import axios from 'axios';

const PINATA_API_KEY = process.env.NEXT_PUBLIC_PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.NEXT_PUBLIC_PINATA_SECRET_KEY;
const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT;
const WEB3_STORAGE_TOKEN = process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN;

export interface UploadProgress {
  percentage: number;
  stage: string;
}

export interface IPFSUploadResult {
  cid: string;
  url: string;
  gateway: string;
}

/**
 * Upload file to IPFS via Pinata
 */
export async function uploadToPinata(
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<IPFSUploadResult> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const metadata = JSON.stringify({
      name: file.name,
      keyvalues: {
        type: 'video',
        uploadedAt: new Date().toISOString(),
      },
    });
    formData.append('pinataMetadata', metadata);

    const options = JSON.stringify({
      cidVersion: 1,
    });
    formData.append('pinataOptions', options);

    onProgress?.({ percentage: 10, stage: 'Uploading to IPFS...' });

    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${PINATA_JWT}`,
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentage = Math.round((progressEvent.loaded * 90) / progressEvent.total) + 10;
            onProgress?.({ percentage, stage: 'Uploading to IPFS...' });
          }
        },
      }
    );

    const cid = response.data.IpfsHash;
    const gateway = `https://gateway.pinata.cloud/ipfs/${cid}`;

    onProgress?.({ percentage: 100, stage: 'Upload complete!' });

    return {
      cid,
      url: `ipfs://${cid}`,
      gateway,
    };
  } catch (error) {
    console.error('Pinata upload error:', error);
    throw new Error('Failed to upload to IPFS via Pinata');
  }
}

/**
 * Upload JSON metadata to IPFS
 */
export async function uploadMetadataToPinata(
  metadata: Record<string, any>
): Promise<IPFSUploadResult> {
  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      metadata,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${PINATA_JWT}`,
        },
      }
    );

    const cid = response.data.IpfsHash;
    const gateway = `https://gateway.pinata.cloud/ipfs/${cid}`;

    return {
      cid,
      url: `ipfs://${cid}`,
      gateway,
    };
  } catch (error) {
    console.error('Metadata upload error:', error);
    throw new Error('Failed to upload metadata to IPFS');
  }
}

/**
 * Pin existing IPFS content
 */
export async function pinByHash(cid: string): Promise<void> {
  try {
    await axios.post(
      'https://api.pinata.cloud/pinning/pinByHash',
      {
        hashToPin: cid,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${PINATA_JWT}`,
        },
      }
    );
  } catch (error) {
    console.error('Pin by hash error:', error);
    throw new Error('Failed to pin content');
  }
}

/**
 * Get IPFS gateway URL
 */
export function getIPFSGatewayUrl(cid: string, preferredGateway?: string): string {
  const gateway = preferredGateway || process.env.NEXT_PUBLIC_IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs/';
  
  // Remove ipfs:// prefix if present
  const cleanCid = cid.replace('ipfs://', '');
  
  return `${gateway}${cleanCid}`;
}

/**
 * Upload video with chunking for large files
 */
export async function uploadLargeVideo(
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<IPFSUploadResult> {
  // For very large files, we could implement chunking
  // For now, use regular upload with progress tracking
  return uploadToPinata(file, onProgress);
}

/**
 * Generate video thumbnail from video file
 */
export async function generateThumbnail(
  videoFile: File,
  timeInSeconds: number = 1
): Promise<File> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.preload = 'metadata';
    video.muted = true;

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(timeInSeconds, video.duration);
    };

    video.onseeked = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const thumbnailFile = new File([blob], 'thumbnail.jpg', { type: 'image/jpeg' });
            resolve(thumbnailFile);
          } else {
            reject(new Error('Failed to generate thumbnail'));
          }
        }, 'image/jpeg', 0.85);
      }
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Get video metadata
 */
export async function getVideoMetadata(videoFile: File): Promise<{
  duration: number;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;

    video.onloadedmetadata = () => {
      resolve({
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });
      URL.revokeObjectURL(video.src);
    };

    video.onerror = () => {
      reject(new Error('Failed to load video metadata'));
    };

    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Fetch metadata from IPFS
 */
export async function fetchIPFSMetadata(cid: string): Promise<any> {
  try {
    const url = getIPFSGatewayUrl(cid);
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch IPFS metadata:', error);
    throw new Error('Failed to fetch metadata from IPFS');
  }
}
