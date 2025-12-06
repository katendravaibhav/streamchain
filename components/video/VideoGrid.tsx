'use client';

import { useState, useEffect } from 'react';
import VideoCard from './VideoCard';

interface Video {
  id: string;
  cid: string;
  title: string;
  thumbnail: string;
  creator: string;
  views: number;
  timestamp: number;
}

export default function VideoGrid({ limit }: { limit?: number }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Fetch videos from The Graph or blockchain
    // For now, show placeholder
    const mockVideos: Video[] = [];
    setVideos(limit ? mockVideos.slice(0, limit) : mockVideos);
    setLoading(false);
  }, [limit]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(limit || 8)].map((_, i) => (
          <div key={i} className="bg-dark-100 rounded-lg animate-pulse">
            <div className="aspect-video bg-dark-200 rounded-t-lg" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-dark-200 rounded w-3/4" />
              <div className="h-3 bg-dark-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No videos found. Be the first to upload!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
