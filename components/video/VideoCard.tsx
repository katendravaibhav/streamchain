'use client';

import Link from 'next/link';
import { Eye, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Video {
  id: string;
  cid: string;
  title: string;
  thumbnail: string;
  creator: string;
  views: number;
  timestamp: number;
}

export default function VideoCard({ video }: { video: Video }) {
  return (
    <Link href={`/watch/${video.cid}`} className="group">
      <div className="bg-dark-100 rounded-lg overflow-hidden transition-all transform hover:scale-105 hover:shadow-xl">
        <div className="relative aspect-video bg-dark-200">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-500">No thumbnail</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all" />
        </div>
        
        <div className="p-4">
          <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
            {video.title}
          </h3>
          
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{video.views.toLocaleString()} views</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{formatDistanceToNow(video.timestamp, { addSuffix: true })}</span>
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-2 truncate">
            {video.creator.slice(0, 6)}...{video.creator.slice(-4)}
          </p>
        </div>
      </div>
    </Link>
  );
}
