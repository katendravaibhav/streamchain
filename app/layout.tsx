import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Web3Provider } from './providers/Web3Provider';
import { Toaster } from 'react-hot-toast';
import Header from '@/components/layout/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'StreamChain - Decentralized Video Platform',
  description: 'Censorship-resistant video streaming with P2P technology, blockchain monetization, and AI moderation',
  keywords: 'decentralized, video, streaming, blockchain, P2P, IPFS, Web3',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-50 text-white min-h-screen`}>
        <Web3Provider>
          <Header />
          <main className="pt-16">
            {children}
          </main>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#27272a',
                color: '#fff',
                border: '1px solid #3f3f46',
              },
            }}
          />
        </Web3Provider>
      </body>
    </html>
  );
}
