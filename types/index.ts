export interface Video {
  id: string;
  cid: string;
  metadataCid: string;
  title: string;
  description: string;
  thumbnailCid: string;
  category: string;
  tags: string[];
  creator: string;
  creatorName?: string;
  timestamp: number;
  views: number;
  likes: number;
  price: bigint;
  requiresPayment: boolean;
  contentRating: string;
  warnings: string[];
  riskScore: number;
  duration?: number;
  magnetURI?: string;
}

export interface Creator {
  address: string;
  name: string;
  contractAddress: string;
  totalVideos: number;
  totalEarnings: bigint;
  subscribers: number;
  joinedAt: number;
}

export interface Subscription {
  tokenId: number;
  tierId: number;
  tierName: string;
  price: bigint;
  duration: number;
  expiration: number;
  active: boolean;
}

export interface Comment {
  id: string;
  videoCid: string;
  author: string;
  content: string;
  timestamp: number;
  likes: number;
  replies?: Comment[];
}

export interface ModerationReport {
  id: number;
  videoCid: string;
  reporter: string;
  reason: string;
  timestamp: number;
  status: 'Pending' | 'UnderReview' | 'Approved' | 'Rejected';
  votesFor: bigint;
  votesAgainst: bigint;
  endTime: number;
}

export interface UserProfile {
  address: string;
  ensName?: string;
  isCreator: boolean;
  creatorContract?: string;
  subscriptions: Subscription[];
  uploadedVideos: Video[];
  likedVideos: string[];
  reputation: number;
}

export interface TorrentStats {
  progress: number;
  downloadSpeed: number;
  uploadSpeed: number;
  numPeers: number;
  downloaded: number;
  uploaded: number;
  ratio: number;
}

export interface UploadMetadata {
  title: string;
  description: string;
  videoCid: string;
  thumbnailCid: string;
  category: string;
  tags: string[];
  creator: string;
  timestamp: number;
  contentRating: string;
  warnings: string[];
  riskScore: number;
  duration?: number;
  width?: number;
  height?: number;
}

export interface ChainConfig {
  id: number;
  name: string;
  network: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: {
    default: { http: string[] };
    public: { http: string[] };
  };
  blockExplorers: {
    default: { name: string; url: string };
  };
  contracts: {
    creatorFactory?: string;
    daoModerator?: string;
    streamToken?: string;
  };
}
