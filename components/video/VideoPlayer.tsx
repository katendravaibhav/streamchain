'use client';

import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import { streamVideo, getTorrentStats, TorrentStats } from '@/lib/webtorrent';
import { getIPFSGatewayUrl } from '@/lib/ipfs';
import { Loader2, Wifi, Download, Upload, Users } from 'lucide-react';
import toast from 'react-hot-toast';

interface VideoPlayerProps {
  cid: string;
  posterUrl?: string;
  hasAccess?: boolean;
  magnetURI?: string;
}

export default function VideoPlayer({ cid, posterUrl, hasAccess = true, magnetURI }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TorrentStats | null>(null);
  const [useP2P, setUseP2P] = useState(true);

  useEffect(() => {
    if (!videoRef.current || !hasAccess) return;

    initializePlayer();

    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [cid, hasAccess, useP2P]);

  const initializePlayer = async () => {
    try {
      setLoading(true);
      setError(null);

      let videoUrl: string;

      if (useP2P && magnetURI) {
        // Use WebTorrent P2P streaming
        toast.loading('Connecting to peers...', { id: 'p2p' });
        
        const { torrent, file } = await streamVideo(
          magnetURI,
          (file) => {
            videoUrl = file.getBlobURL();
            setupVideoJS(videoUrl);
            toast.success('Streaming via P2P', { id: 'p2p' });
          },
          (progress, downloadSpeed, uploadSpeed, numPeers) => {
            setStats({
              progress,
              downloadSpeed,
              uploadSpeed,
              numPeers,
              downloaded: 0,
              uploaded: 0,
              ratio: 0,
            });
          },
          (error) => {
            console.error('P2P error:', error);
            toast.error('P2P failed, using HTTP fallback', { id: 'p2p' });
            fallbackToHTTP();
          }
        );
      } else {
        // Fallback to HTTP streaming
        fallbackToHTTP();
      }
    } catch (err) {
      console.error('Player initialization error:', err);
      setError('Failed to load video');
      toast.error('Failed to load video');
    } finally {
      setLoading(false);
    }
  };

  const fallbackToHTTP = () => {
    const httpUrl = getIPFSGatewayUrl(cid);
    setupVideoJS(httpUrl);
    toast.success('Streaming via HTTP', { id: 'p2p' });
  };

  const setupVideoJS = (src: string) => {
    if (!videoRef.current) return;

    const player = videojs(videoRef.current, {
      controls: true,
      autoplay: false,
      preload: 'auto',
      fluid: true,
      poster: posterUrl,
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      controlBar: {
        children: [
          'playToggle',
          'volumePanel',
          'currentTimeDisplay',
          'timeDivider',
          'durationDisplay',
          'progressControl',
          'remainingTimeDisplay',
          'playbackRateMenuButton',
          'qualitySelector',
          'fullscreenToggle',
        ],
      },
    });

    player.src({ src, type: 'video/mp4' });

    player.on('error', () => {
      setError('Playback error occurred');
    });

    playerRef.current = player;
  };

  if (!hasAccess) {
    return (
      <div className="aspect-video bg-dark-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-xl font-bold mb-2">Premium Content</h3>
          <p className="text-gray-400 mb-4">Subscribe or purchase to watch this video</p>
          <button className="px-6 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors">
            Get Access
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 bg-dark-100 rounded-lg flex items-center justify-center z-10">
          <Loader2 className="w-12 h-12 animate-spin text-primary-500" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 bg-dark-100 rounded-lg flex items-center justify-center z-10">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => initializePlayer()}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      <div data-vjs-player>
        <video
          ref={videoRef}
          className="video-js vjs-big-play-centered w-full rounded-lg"
        />
      </div>

      {/* P2P Stats */}
      {useP2P && stats && stats.numPeers > 0 && (
        <div className="mt-4 p-4 bg-dark-100 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-green-500">
                <Wifi className="w-4 h-4" />
                <span>P2P Enabled</span>
              </div>
              
              <div className="flex items-center space-x-2 text-gray-400">
                <Users className="w-4 h-4" />
                <span>{stats.numPeers} peers</span>
              </div>
              
              <div className="flex items-center space-x-2 text-blue-400">
                <Download className="w-4 h-4" />
                <span>{(stats.downloadSpeed / 1024 / 1024).toFixed(2)} MB/s</span>
              </div>
              
              <div className="flex items-center space-x-2 text-purple-400">
                <Upload className="w-4 h-4" />
                <span>{(stats.uploadSpeed / 1024 / 1024).toFixed(2)} MB/s</span>
              </div>
            </div>

            <button
              onClick={() => setUseP2P(!useP2P)}
              className="text-xs px-3 py-1 bg-dark-200 hover:bg-dark-300 rounded transition-colors"
            >
              Switch to {useP2P ? 'HTTP' : 'P2P'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
