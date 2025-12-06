# StreamChain Setup & Installation Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v18.0.0 or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Git** ([Download](https://git-scm.com/))
- **MetaMask** browser extension ([Install](https://metamask.io/))

## API Keys & Accounts Setup

### 1. WalletConnect Project ID

1. Visit [WalletConnect Cloud](https://cloud.walletconnect.com/)
2. Create a new project
3. Copy your Project ID

### 2. Alchemy (RPC Provider)

1. Go to [Alchemy](https://www.alchemy.com/)
2. Sign up and create a new app
3. Select your desired network (Ethereum, Polygon, etc.)
4. Copy your API key

### 3. Pinata (IPFS Storage)

1. Visit [Pinata](https://www.pinata.cloud/)
2. Create an account
3. Generate API keys:
   - Go to API Keys section
   - Create new key with admin permissions
   - Copy API Key, API Secret, and JWT

### 4. Web3.Storage (Alternative IPFS)

1. Visit [Web3.Storage](https://web3.storage/)
2. Create account
3. Generate API token

## Installation Steps

### Step 1: Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/streamchain.git
cd streamchain

# Install dependencies
npm install

# This will install:
# - Next.js, React, TypeScript
# - Wagmi, Viem, RainbowKit (Web3)
# - Hardhat, ethers (Smart contracts)
# - TensorFlow.js, NSFW.js (AI)
# - WebTorrent, Video.js (Streaming)
# - Pinata SDK, IPFS client
# - And all other dependencies
```

### Step 2: Environment Configuration

```bash
# Copy environment template
cp .env.example .env
```

Edit `.env` file with your credentials:

```env
# === WalletConnect ===
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_walletconnect_project_id

# === RPC Providers ===
NEXT_PUBLIC_ALCHEMY_ID=your_alchemy_api_key
NEXT_PUBLIC_INFURA_ID=your_infura_api_key

# === IPFS Storage ===
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_SECRET_KEY=your_pinata_secret_key
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_token
NEXT_PUBLIC_WEB3_STORAGE_TOKEN=your_web3storage_token

# === Smart Contract Deployment (Fill after deployment) ===
NEXT_PUBLIC_STREAM_TOKEN_ADDRESS=
NEXT_PUBLIC_DAO_MODERATOR_ADDRESS=
NEXT_PUBLIC_CREATOR_FACTORY_ADDRESS=

# === Chain Config ===
NEXT_PUBLIC_DEFAULT_CHAIN=polygon
NEXT_PUBLIC_ENABLE_TESTNET=true

# === Platform Settings ===
NEXT_PUBLIC_PLATFORM_FEE_PERCENTAGE=10
NEXT_PUBLIC_MAX_VIDEO_SIZE_MB=5000

# === Private Key (For Deployment Only - NEVER COMMIT) ===
PRIVATE_KEY=your_private_key_here
```

**Security Note**: Never commit your `.env` file or share your private keys!

### Step 3: Compile Smart Contracts

```bash
# Compile Solidity contracts
npm run compile

# This creates:
# - artifacts/ (compiled contracts)
# - typechain-types/ (TypeScript types)
# - cache/ (Hardhat cache)
```

### Step 4: Deploy Smart Contracts

#### Option A: Local Hardhat Network (Testing)

```bash
# Terminal 1: Start local blockchain
npx hardhat node

# Terminal 2: Deploy contracts
npx hardhat run scripts/deploy.ts --network localhost
```

#### Option B: Testnet (Polygon Mumbai)

```bash
# Deploy to Polygon Mumbai testnet
npx hardhat run scripts/deploy.ts --network polygonMumbai

# Save the output contract addresses to your .env file
```

#### Option C: Mainnet (Production)

```bash
# Deploy to Polygon mainnet (COSTS REAL MONEY)
npx hardhat run scripts/deploy.ts --network polygon
```

After deployment, you'll see output like:

```
=== Deployment Summary ===
StreamToken: 0x1234...
DAOModerator: 0x5678...
CreatorFactory: 0x9abc...

=== Add these to your .env file ===
NEXT_PUBLIC_STREAM_TOKEN_ADDRESS=0x1234...
NEXT_PUBLIC_DAO_MODERATOR_ADDRESS=0x5678...
NEXT_PUBLIC_CREATOR_FACTORY_ADDRESS=0x9abc...
```

**Copy these addresses to your `.env` file!**

### Step 5: Start Development Server

```bash
# Start Next.js development server
npm run dev

# Server will start at http://localhost:3000
```

Visit `http://localhost:3000` in your browser!

## Testing the Application

### 1. Connect Wallet

1. Open the app in your browser
2. Click "Connect Wallet" button
3. Select MetaMask (or your preferred wallet)
4. Approve the connection

### 2. Get Test Tokens (Testnet Only)

For Polygon Mumbai testnet:

```bash
# Visit Mumbai Faucet
https://faucet.polygon.technology/

# Enter your wallet address
# Request test MATIC
```

### 3. Upload Your First Video

1. Click "Upload" in the navigation
2. Drag & drop a video file
3. Fill in title and description
4. Wait for AI moderation
5. Click "Publish Video"
6. Approve the transaction in MetaMask

### 4. Watch Videos

1. Go to homepage
2. Browse videos (or click your uploaded video)
3. Click on a video to watch
4. Video will stream via P2P WebTorrent!

## Troubleshooting

### Issue: "Cannot connect to wallet"

**Solution**:
- Ensure MetaMask is installed
- Check that you're on the correct network
- Clear browser cache and reload

### Issue: "Upload failed"

**Solutions**:
- Check Pinata API keys are correct
- Verify video file is under 5GB
- Check internet connection
- Try uploading a smaller test video first

### Issue: "Transaction failed"

**Solutions**:
- Ensure you have enough tokens for gas
- Check contract addresses in .env are correct
- Verify you're on the correct network
- Try increasing gas limit

### Issue: "Video won't play"

**Solutions**:
- Check browser supports WebTorrent (WebRTC/WebSockets)
- Try switching to HTTP fallback
- Verify IPFS gateway is accessible
- Check video was uploaded successfully

### Issue: "AI moderation not working"

**Solutions**:
- Wait a few seconds for models to load
- Check browser console for errors
- Ensure browser supports TensorFlow.js
- Try refreshing the page

## Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# Smart Contracts
npm run compile          # Compile contracts
npx hardhat test         # Run contract tests
npx hardhat coverage     # Generate coverage report
npx hardhat clean        # Clean artifacts

# Deployment
npm run deploy           # Deploy contracts
```

## Project Structure

```
streamchain/
├── app/                 # Next.js 14 app directory
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Homepage
│   ├── upload/         # Upload page
│   └── watch/[cid]/    # Video player page
├── components/         # React components
├── contracts/          # Solidity smart contracts
├── lib/               # Utility libraries
│   ├── ipfs.ts        # IPFS functions
│   ├── webtorrent.ts  # P2P streaming
│   ├── moderation.ts  # AI moderation
│   └── utils.ts       # Helper functions
├── scripts/           # Deployment scripts
├── public/            # Static assets
└── .env              # Environment variables
```

## Next Steps

1. **Test Everything**: Upload videos, watch them, test subscriptions
2. **Customize Branding**: Update colors, logo, and metadata
3. **Add Features**: Implement comments, live streaming, etc.
4. **Deploy Frontend**: Deploy to Vercel, Netlify, or your server
5. **Monitor**: Set up analytics and error tracking
6. **Launch**: Share with your community!

## Production Deployment

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel deploy --prod
```

### Frontend (Docker)

```bash
# Build Docker image
docker build -t streamchain .

# Run container
docker run -p 3000:3000 streamchain
```

### Smart Contracts (Mainnet)

Before deploying to mainnet:

1. **Audit Contracts**: Get professional security audit
2. **Test Thoroughly**: Test on testnet for weeks
3. **Fund Deployer**: Ensure deployer wallet has enough tokens
4. **Deploy**: Run deployment script on mainnet
5. **Verify**: Verify contracts on Etherscan/Polygonscan

## Security Checklist

- [ ] Never commit `.env` file
- [ ] Never share private keys
- [ ] Audit smart contracts before mainnet
- [ ] Use hardware wallet for mainnet deployment
- [ ] Enable 2FA on all service accounts
- [ ] Regular security updates
- [ ] Monitor contract activity
- [ ] Have emergency pause mechanism

## Getting Help

- **Documentation**: Check README.md
- **GitHub Issues**: Report bugs
- **Discord**: Join community (link in README)
- **Twitter**: Follow @StreamChainHQ

## License

MIT License - see LICENSE file

---

**Congratulations!** 🎉 You now have a fully functional decentralized video streaming platform!
