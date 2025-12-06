import WebTorrent from 'webtorrent';

let client: WebTorrent.Instance | null = null;

/**
 * Initialize WebTorrent client
 */
export function getWebTorrentClient(): WebTorrent.Instance {
  if (!client) {
    client = new WebTorrent({
      tracker: {
        announce: [
          'wss://tracker.openwebtorrent.com',
          'wss://tracker.btorrent.xyz',
          'wss://tracker.webtorrent.dev',
        ],
      },
    });

    client.on('error', (err) => {
      console.error('WebTorrent error:', err);
    });
  }

  return client;
}

/**
 * Create torrent from video file
 */
export function createTorrent(
  file: File,
  onProgress?: (percentage: number) => void
): Promise<{ magnetURI: string; torrentFile: Blob; infoHash: string }> {
  return new Promise((resolve, reject) => {
    const client = getWebTorrentClient();

    const opts = {
      name: file.name,
      announce: [
        'wss://tracker.openwebtorrent.com',
        'wss://tracker.btorrent.xyz',
        'wss://tracker.webtorrent.dev',
      ],
    };

    client.seed(file, opts, (torrent) => {
      torrent.on('upload', () => {
        const percentage = Math.round((torrent.uploaded / file.size) * 100);
        onProgress?.(percentage);
      });

      // Generate torrent file
      const torrentBlob = new Blob([torrent.torrentFile], { type: 'application/x-bittorrent' });

      resolve({
        magnetURI: torrent.magnetURI,
        torrentFile: torrentBlob,
        infoHash: torrent.infoHash,
      });
    });

    client.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Stream video from magnet URI or torrent
 */
export async function streamVideo(
  magnetURI: string,
  onReady?: (file: WebTorrent.TorrentFile) => void,
  onProgress?: (progress: number, downloadSpeed: number, uploadSpeed: number, numPeers: number) => void,
  onError?: (error: Error) => void
): Promise<{ torrent: WebTorrent.Torrent; file: WebTorrent.TorrentFile }> {
  return new Promise((resolve, reject) => {
    const client = getWebTorrentClient();

    const torrent = client.add(magnetURI, {
      announce: [
        'wss://tracker.openwebtorrent.com',
        'wss://tracker.btorrent.xyz',
        'wss://tracker.webtorrent.dev',
      ],
    });

    torrent.on('ready', () => {
      const file = torrent.files.find(f => f.name.match(/\.(mp4|webm|mkv|avi)$/i));
      
      if (!file) {
        const error = new Error('No video file found in torrent');
        onError?.(error);
        reject(error);
        return;
      }

      onReady?.(file);
      resolve({ torrent, file });
    });

    torrent.on('download', () => {
      const progress = (torrent.progress * 100);
      onProgress?.(
        progress,
        torrent.downloadSpeed,
        torrent.uploadSpeed,
        torrent.numPeers
      );
    });

    torrent.on('error', (err) => {
      onError?.(err);
      reject(err);
    });
  });
}

/**
 * Stream video from IPFS CID using WebTorrent
 */
export async function streamFromIPFS(
  ipfsCid: string,
  httpFallback?: string,
  onReady?: (url: string) => void,
  onError?: (error: Error) => void
): Promise<string> {
  try {
    // First, try to get the file via HTTP to seed it
    if (httpFallback) {
      const response = await fetch(httpFallback);
      const blob = await response.blob();
      const file = new File([blob], 'video.mp4', { type: blob.type });

      // Create torrent and start seeding
      const { magnetURI } = await createTorrent(file);
      
      // Now stream from the torrent
      const { file: torrentFile } = await streamVideo(magnetURI);
      
      const url = torrentFile.getBlobURL();
      onReady?.(url);
      return url;
    }

    throw new Error('HTTP fallback required for IPFS streaming');
  } catch (error) {
    console.error('IPFS streaming error:', error);
    onError?.(error as Error);
    throw error;
  }
}

/**
 * Get video blob URL from torrent file
 */
export function getVideoURL(file: WebTorrent.TorrentFile): string {
  return file.getBlobURL();
}

/**
 * Render video to HTML element
 */
export function renderToVideo(
  file: WebTorrent.TorrentFile,
  videoElement: HTMLVideoElement
): void {
  file.renderTo(videoElement, {
    autoplay: false,
    controls: false, // We'll use Video.js controls
  });
}

/**
 * Destroy torrent and free resources
 */
export function destroyTorrent(torrent: WebTorrent.Torrent): Promise<void> {
  return new Promise((resolve) => {
    torrent.destroy({ destroyStore: false }, () => {
      resolve();
    });
  });
}

/**
 * Get torrent stats
 */
export interface TorrentStats {
  progress: number;
  downloadSpeed: number;
  uploadSpeed: number;
  numPeers: number;
  downloaded: number;
  uploaded: number;
  ratio: number;
}

export function getTorrentStats(torrent: WebTorrent.Torrent): TorrentStats {
  return {
    progress: torrent.progress * 100,
    downloadSpeed: torrent.downloadSpeed,
    uploadSpeed: torrent.uploadSpeed,
    numPeers: torrent.numPeers,
    downloaded: torrent.downloaded,
    uploaded: torrent.uploaded,
    ratio: torrent.downloaded > 0 ? torrent.uploaded / torrent.downloaded : 0,
  };
}

/**
 * Format bytes to human-readable format
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Format speed (bytes/sec to human-readable)
 */
export function formatSpeed(bytesPerSecond: number): string {
  return `${formatBytes(bytesPerSecond)}/s`;
}

/**
 * Cleanup WebTorrent client
 */
export function destroyClient(): Promise<void> {
  return new Promise((resolve) => {
    if (client) {
      client.destroy(() => {
        client = null;
        resolve();
      });
    } else {
      resolve();
    }
  });
}
