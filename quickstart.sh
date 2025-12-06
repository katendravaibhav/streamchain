#!/bin/bash

# StreamChain Quick Start Script
# This script helps you get started with StreamChain quickly

echo "🎬 StreamChain - Quick Start Setup"
echo "=================================="
echo ""

# Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d 'v' -f 2 | cut -d '.' -f 1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18 or higher is required"
    echo "   Current version: $(node -v)"
    echo "   Please upgrade Node.js: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env file with your API keys:"
    echo "   - NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID"
    echo "   - NEXT_PUBLIC_ALCHEMY_ID"
    echo "   - NEXT_PUBLIC_PINATA_JWT"
    echo ""
    read -p "Press Enter when you've updated .env file..."
else
    echo "✅ .env file already exists"
fi
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
echo "   This may take a few minutes..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo ""

# Compile smart contracts
echo "🔨 Compiling smart contracts..."
npm run compile
if [ $? -eq 0 ]; then
    echo "✅ Contracts compiled successfully"
else
    echo "❌ Failed to compile contracts"
    exit 1
fi
echo ""

# Ask about deployment
echo "🚀 Deployment Options:"
echo "   1. Skip deployment (use later)"
echo "   2. Deploy to local Hardhat network"
echo "   3. Deploy to Polygon Mumbai testnet"
echo ""
read -p "Choose option (1-3): " DEPLOY_OPTION

case $DEPLOY_OPTION in
    2)
        echo ""
        echo "Starting local Hardhat node..."
        echo "Keep this terminal open and run deployment in a new terminal:"
        echo "   npx hardhat run scripts/deploy.ts --network localhost"
        npx hardhat node
        ;;
    3)
        echo ""
        echo "Deploying to Polygon Mumbai testnet..."
        echo "Make sure you have:"
        echo "   - PRIVATE_KEY in .env file"
        echo "   - Test MATIC in your wallet"
        echo ""
        read -p "Continue? (y/n): " CONTINUE
        if [ "$CONTINUE" = "y" ]; then
            npx hardhat run scripts/deploy.ts --network polygonMumbai
            if [ $? -eq 0 ]; then
                echo ""
                echo "✅ Deployment successful!"
                echo "⚠️  Don't forget to update .env with contract addresses"
            fi
        fi
        ;;
    *)
        echo "Skipping deployment"
        ;;
esac

echo ""
echo "=================================="
echo "🎉 Setup Complete!"
echo "=================================="
echo ""
echo "Next steps:"
echo "   1. npm run dev           - Start development server"
echo "   2. Visit http://localhost:3000"
echo "   3. Connect your wallet"
echo "   4. Upload your first video!"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Project overview"
echo "   - SETUP.md - Detailed setup guide"
echo "   - PROJECT_SUMMARY.md - Complete feature list"
echo ""
echo "❓ Need help?"
echo "   - Check documentation"
echo "   - Visit Discord: discord.gg/streamchain"
echo "   - GitHub Issues: github.com/streamchain/streamchain/issues"
echo ""
echo "Happy streaming! 🎬🚀"
