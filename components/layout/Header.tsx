'use client';

import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Video, Search, Upload, TrendingUp, Home, User } from 'lucide-react';
import { useAccount } from 'wagmi';

export default function Header() {
  const { address, isConnected } = useAccount();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-dark-50 border-b border-dark-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <Video className="w-8 h-8 text-primary-500 group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              StreamChain
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="flex items-center space-x-1 text-gray-300 hover:text-primary-400 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <Link
              href="/trending"
              className="flex items-center space-x-1 text-gray-300 hover:text-primary-400 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Trending</span>
            </Link>
            <Link
              href="/explore"
              className="flex items-center space-x-1 text-gray-300 hover:text-primary-400 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Explore</span>
            </Link>
            {isConnected && (
              <>
                <Link
                  href="/upload"
                  className="flex items-center space-x-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload</span>
                </Link>
                <Link
                  href={`/creator/${address}`}
                  className="flex items-center space-x-1 text-gray-300 hover:text-primary-400 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
              </>
            )}
          </nav>

          {/* Wallet Connect */}
          <div className="flex items-center space-x-4">
            <ConnectButton
              chainStatus="icon"
              showBalance={false}
              accountStatus={{
                smallScreen: 'avatar',
                largeScreen: 'full',
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
