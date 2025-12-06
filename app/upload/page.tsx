'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Film, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadToPinata, generateThumbnail, getVideoMetadata, uploadMetadataToPinata, UploadProgress } from '@/lib/ipfs';
import { moderateContent, getContentRating, generateWarnings, ModerationResult } from '@/lib/moderation';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import toast from 'react-hot-toast';
import { parseEther } from 'viem';

const CREATOR_FACTORY_ABI = [
  {
    inputs: [{ name: '_creatorName', type: 'string' }],
    name: 'deployCreatorContract',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ name: '_creator', type: 'address' }],
    name: 'getCreatorContract',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
];

const CREATOR_CONTRACT_ABI = [
  {
    inputs: [
      { name: '_ipfsCid', type: 'string' },
      { name: '_price', type: 'uint256' },
      { name: '_requiresPayment', type: 'bool' },
    ],
    name: 'uploadVideo',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
];

export default function VideoUpload() {
  const { address, isConnected } = useAccount();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('0.01');
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [moderationResult, setModerationResult] = useState<ModerationResult | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setVideoFile(file);
      
      // Generate thumbnail
      try {
        const thumbnail = await generateThumbnail(file, 2);
        setThumbnailFile(thumbnail);
      } catch (error) {
        console.error('Thumbnail generation failed:', error);
        toast.error('Failed to generate thumbnail');
      }

      // Get metadata
      try {
        const metadata = await getVideoMetadata(file);
        console.log('Video metadata:', metadata);
      } catch (error) {
        console.error('Metadata extraction failed:', error);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.webm', '.mov', '.avi', '.mkv'],
    },
    maxSize: 5 * 1024 * 1024 * 1024, // 5GB
    multiple: false,
  });

  const handleModeration = async () => {
    if (!videoFile) return;

    setCurrentStep(2);
    toast.loading('Analyzing content...', { id: 'moderation' });

    try {
      const result = await moderateContent(videoFile, title, description);
      setModerationResult(result);
      
      if (result.isApproved) {
        toast.success('Content approved!', { id: 'moderation' });
      } else if (result.requiresReview) {
        toast.success('Content flagged for community review', { id: 'moderation' });
      } else {
        toast.error('Content violates guidelines', { id: 'moderation' });
      }

      setCurrentStep(3);
    } catch (error) {
      console.error('Moderation failed:', error);
      toast.error('Moderation failed', { id: 'moderation' });
    }
  };

  const handleUpload = async () => {
    if (!videoFile || !isConnected || !moderationResult) return;

    setIsUploading(true);

    try {
      // Upload video to IPFS
      toast.loading('Uploading video to IPFS...', { id: 'upload' });
      const videoResult = await uploadToPinata(videoFile, setUploadProgress);
      
      // Upload thumbnail
      let thumbnailCid = '';
      if (thumbnailFile) {
        const thumbResult = await uploadToPinata(thumbnailFile);
        thumbnailCid = thumbResult.cid;
      }

      // Create metadata
      const metadata = {
        title,
        description,
        videoCid: videoResult.cid,
        thumbnailCid,
        category,
        tags: tags.split(',').map(t => t.trim()),
        creator: address,
        timestamp: Date.now(),
        contentRating: getContentRating(moderationResult),
        warnings: generateWarnings(moderationResult),
        riskScore: moderationResult.riskScore,
      };

      // Upload metadata
      const metadataResult = await uploadMetadataToPinata(metadata);
      toast.success('Uploaded to IPFS!', { id: 'upload' });

      // TODO: Get or create creator contract
      const creatorContractAddress = process.env.NEXT_PUBLIC_CREATOR_FACTORY_ADDRESS;
      
      if (!creatorContractAddress) {
        throw new Error('Creator factory not configured');
      }

      // Upload to blockchain
      toast.loading('Publishing to blockchain...', { id: 'blockchain' });
      
      writeContract({
        address: creatorContractAddress as `0x${string}`,
        abi: CREATOR_CONTRACT_ABI,
        functionName: 'uploadVideo',
        args: [
          metadataResult.cid,
          parseEther(isPaid ? price : '0'),
          isPaid,
        ],
      });

    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Upload failed', { id: 'upload' });
      setIsUploading(false);
    }
  };

  // Watch for transaction success
  if (isSuccess && isUploading) {
    toast.success('Video published successfully!', { id: 'blockchain' });
    setIsUploading(false);
    // Reset form
    setVideoFile(null);
    setTitle('');
    setDescription('');
    setCurrentStep(1);
  }

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <Film className="w-20 h-20 mx-auto mb-6 text-primary-500" />
          <h2 className="text-3xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-gray-400">
            Please connect your wallet to upload videos to StreamChain.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Upload Video</h1>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-12">
          <Step number={1} title="Upload" active={currentStep === 1} completed={currentStep > 1} />
          <div className="flex-1 h-1 bg-dark-200 mx-4" />
          <Step number={2} title="Moderation" active={currentStep === 2} completed={currentStep > 2} />
          <div className="flex-1 h-1 bg-dark-200 mx-4" />
          <Step number={3} title="Publish" active={currentStep === 3} completed={currentStep > 3} />
        </div>

        {/* Step 1: Upload File */}
        {currentStep === 1 && (
          <div className="space-y-6">
            {!videoFile ? (
              <div
                {...getRootProps()}
                className={`
                  border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
                  transition-all
                  ${isDragActive ? 'border-primary-500 bg-primary-900/20' : 'border-dark-300 hover:border-primary-600'}
                `}
              >
                <input {...getInputProps()} />
                <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-xl mb-2">
                  {isDragActive ? 'Drop video here' : 'Drag & drop video, or click to select'}
                </p>
                <p className="text-gray-400 text-sm">
                  Supports MP4, WebM, MOV, AVI, MKV (Max 5GB)
                </p>
              </div>
            ) : (
              <div className="bg-dark-100 rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <Film className="w-12 h-12 text-primary-500" />
                    <div>
                      <h3 className="font-semibold">{videoFile.name}</h3>
                      <p className="text-sm text-gray-400">
                        {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setVideoFile(null);
                      setThumbnailFile(null);
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {thumbnailFile && (
                  <div className="mt-4">
                    <img
                      src={URL.createObjectURL(thumbnailFile)}
                      alt="Thumbnail"
                      className="w-full max-w-xs rounded"
                    />
                  </div>
                )}
              </div>
            )}

            {videoFile && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 bg-dark-100 rounded-lg border border-dark-300 focus:border-primary-500 focus:outline-none"
                    placeholder="Enter video title"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 bg-dark-100 rounded-lg border border-dark-300 focus:border-primary-500 focus:outline-none h-32"
                    placeholder="Describe your video"
                    maxLength={5000}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2 bg-dark-100 rounded-lg border border-dark-300 focus:border-primary-500 focus:outline-none"
                    >
                      <option value="">Select category</option>
                      <option value="gaming">Gaming</option>
                      <option value="education">Education</option>
                      <option value="entertainment">Entertainment</option>
                      <option value="technology">Technology</option>
                      <option value="music">Music</option>
                      <option value="news">News</option>
                      <option value="sports">Sports</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Tags</label>
                    <input
                      type="text"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      className="w-full px-4 py-2 bg-dark-100 rounded-lg border border-dark-300 focus:border-primary-500 focus:outline-none"
                      placeholder="web3, crypto, blockchain"
                    />
                  </div>
                </div>

                <div className="bg-dark-100 rounded-lg p-4">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPaid}
                      onChange={(e) => setIsPaid(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="font-medium">Paid Content</span>
                  </label>

                  {isPaid && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium mb-2">Price (ETH)</label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        step="0.001"
                        min="0.001"
                        className="w-full px-4 py-2 bg-dark-50 rounded-lg border border-dark-300 focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={handleModeration}
                  disabled={!title || !description}
                  className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-300 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
                >
                  Continue to Moderation
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 2: Moderation */}
        {currentStep === 2 && (
          <div className="text-center py-12">
            <div className="animate-pulse">
              <Shield className="w-20 h-20 mx-auto mb-4 text-primary-500" />
              <h3 className="text-2xl font-bold mb-2">Analyzing Content</h3>
              <p className="text-gray-400">AI is checking your content for compliance...</p>
            </div>
          </div>
        )}

        {/* Step 3: Publish */}
        {currentStep === 3 && moderationResult && (
          <div className="space-y-6">
            <div className={`
              p-6 rounded-lg border-2
              ${moderationResult.isApproved ? 'border-green-500 bg-green-900/20' : 
                moderationResult.requiresReview ? 'border-yellow-500 bg-yellow-900/20' : 
                'border-red-500 bg-red-900/20'}
            `}>
              <div className="flex items-start space-x-4">
                {moderationResult.isApproved ? (
                  <CheckCircle className="w-8 h-8 text-green-500 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">
                    {moderationResult.isApproved ? 'Content Approved!' :
                     moderationResult.requiresReview ? 'Requires Review' :
                     'Content Flagged'}
                  </h3>
                  <p className="text-gray-300 mb-4">
                    Risk Score: {moderationResult.riskScore.toFixed(1)}/100
                  </p>
                  <p className="text-sm text-gray-400 mb-2">
                    Content Rating: {getContentRating(moderationResult)}
                  </p>
                  {generateWarnings(moderationResult).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {generateWarnings(moderationResult).map((warning, i) => (
                        <span key={i} className="px-3 py-1 bg-dark-100 rounded-full text-sm">
                          {warning}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {uploadProgress && (
              <div className="bg-dark-100 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm">{uploadProgress.stage}</span>
                  <span className="text-sm">{uploadProgress.percentage}%</span>
                </div>
                <div className="w-full bg-dark-300 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all"
                    style={{ width: `${uploadProgress.percentage}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={isUploading || isPending || !moderationResult.isApproved}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-300 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
            >
              {isUploading || isPending ? 'Publishing...' : 'Publish Video'}
            </button>

            {!moderationResult.isApproved && (
              <p className="text-center text-sm text-gray-400">
                {moderationResult.requiresReview 
                  ? 'This content will be sent for community review before publishing.'
                  : 'This content violates our guidelines and cannot be published.'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Step({ number, title, active, completed }: { number: number; title: string; active: boolean; completed: boolean }) {
  return (
    <div className="flex items-center space-x-2">
      <div className={`
        w-10 h-10 rounded-full flex items-center justify-center font-bold
        ${completed ? 'bg-green-500 text-white' :
          active ? 'bg-primary-600 text-white' :
          'bg-dark-200 text-gray-400'}
      `}>
        {completed ? <CheckCircle className="w-6 h-6" /> : number}
      </div>
      <span className={`font-medium ${active ? 'text-white' : 'text-gray-400'}`}>
        {title}
      </span>
    </div>
  );
}
