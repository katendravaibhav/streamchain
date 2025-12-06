'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAccount } from 'wagmi';
import VideoPlayer from '@/components/video/VideoPlayer';
import { fetchIPFSMetadata, getIPFSGatewayUrl } from '@/lib/ipfs';
import { Eye, ThumbsUp, Share2, Flag, Coins } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Video } from '@/types';

export default function WatchPage() {
  const params = useParams();
  const cid = params?.cid as string;
  const { address, isConnected } = useAccount();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    if (cid) {
      loadVideo();
    }
  }, [cid]);

  const loadVideo = async () => {
    try {
      setLoading(true);
      
      // Fetch metadata from IPFS
      const metadata = await fetchIPFSMetadata(cid);
      
      setVideo({
        id: cid,
        cid: metadata.videoCid,
        metadataCid: cid,
        ...metadata,
      });

      // TODO: Check if user has access (subscription or purchase)
      setHasAccess(true);
    } catch (error) {
      console.error('Failed to load video:', error);
      toast.error('Failed to load video');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return;
    }
    // TODO: Implement on-chain like with small fee
    toast.success('Liked!');
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  const handleReport = () => {
    // TODO: Open report modal
    toast('Report feature coming soon');
  };

  const handleTip = () => {
    // TODO: Open tip modal
    toast('Tip feature coming soon');
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="aspect-video bg-dark-100 rounded-lg animate-pulse mb-6" />
          <div className="space-y-4">
            <div className="h-8 bg-dark-100 rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-dark-100 rounded w-1/2 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Video not found</h2>
          <p className="text-gray-400">This video may have been removed or the link is incorrect.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Video Player */}
        <div className="mb-6">
          <VideoPlayer
            cid={video.cid}
            posterUrl={video.thumbnailCid ? getIPFSGatewayUrl(video.thumbnailCid) : undefined}
            hasAccess={hasAccess}
          />
        </div>

        {/* Video Info */}
        <div className="space-y-6">
          {/* Title and Actions */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{video.title}</h1>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6 text-gray-400">
                <div className="flex items-center space-x-2">
                  <Eye className="w-5 h-5" />
                  <span>{video.views?.toLocaleString() || 0} views</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span>{new Date(video.timestamp).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleLike}
                  className="flex items-center space-x-2 px-4 py-2 bg-dark-100 hover:bg-dark-200 rounded-lg transition-colors"
                >
                  <ThumbsUp className="w-5 h-5" />
                  <span>{video.likes || 0}</span>
                </button>
                
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 px-4 py-2 bg-dark-100 hover:bg-dark-200 rounded-lg transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                  <span>Share</span>
                </button>
                
                <button
                  onClick={handleTip}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                >
                  <Coins className="w-5 h-5" />
                  <span>Tip</span>
                </button>
                
                <button
                  onClick={handleReport}
                  className="flex items-center space-x-2 px-4 py-2 bg-dark-100 hover:bg-dark-200 rounded-lg transition-colors"
                >
                  <Flag className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Creator Info */}
          <div className="flex items-center justify-between p-4 bg-dark-100 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full" />
              <div>
                <h3 className="font-semibold">{video.creatorName || 'Anonymous'}</h3>
                <p className="text-sm text-gray-400">
                  {video.creator.slice(0, 6)}...{video.creator.slice(-4)}
                </p>
              </div>
            </div>
            
            <button className="px-6 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors">
              Subscribe
            </button>
          </div>

          {/* Description */}
          <div className="p-4 bg-dark-100 rounded-lg">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-300 whitespace-pre-wrap">{video.description}</p>
            
            {video.tags && video.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {video.tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 bg-dark-200 rounded-full text-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {video.warnings && video.warnings.length > 0 && (
              <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
                <p className="text-sm text-yellow-400">
                  <strong>Content Warning:</strong> {video.warnings.join(', ')}
                </p>
              </div>
            )}
          </div>

          {/* Comments Section - Placeholder */}
          <div className="p-4 bg-dark-100 rounded-lg">
            <h3 className="font-semibold mb-4">Comments</h3>
            <p className="text-gray-400 text-center py-8">
              Comments feature coming soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
