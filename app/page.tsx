import Link from 'next/link';
import { Play, Shield, Coins, Users, Zap, Globe } from 'lucide-react';
import VideoGrid from '@/components/video/VideoGrid';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/20 to-transparent"></div>
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 bg-clip-text text-transparent animate-fade-in">
              Decentralized Video Streaming
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 animate-slide-up">
              Own your content. Earn fairly. Stream freely.
              <br />
              No censorship. No middlemen. Pure Web3.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
              <Link
                href="/explore"
                className="px-8 py-4 bg-primary-600 hover:bg-primary-700 rounded-lg text-lg font-semibold transition-all transform hover:scale-105"
              >
                <Play className="inline w-5 h-5 mr-2" />
                Start Watching
              </Link>
              <Link
                href="/upload"
                className="px-8 py-4 bg-dark-200 hover:bg-dark-300 rounded-lg text-lg font-semibold transition-all transform hover:scale-105 border border-dark-400"
              >
                Become a Creator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-dark-100">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Why StreamChain?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-12 h-12 text-primary-500" />}
              title="Censorship Resistant"
              description="Your content lives on IPFS. No single entity can take it down or ban your account."
            />
            <FeatureCard
              icon={<Coins className="w-12 h-12 text-primary-500" />}
              title="90% Revenue Share"
              description="Keep 90% of your earnings. Get paid instantly in crypto. No 30-day holds."
            />
            <FeatureCard
              icon={<Zap className="w-12 h-12 text-primary-500" />}
              title="P2P Streaming"
              description="WebTorrent-powered streaming. Faster load times, lower costs, better experience."
            />
            <FeatureCard
              icon={<Shield className="w-12 h-12 text-primary-500" />}
              title="AI Moderation"
              description="Client-side AI keeps content safe without compromising privacy or freedom."
            />
            <FeatureCard
              icon={<Users className="w-12 h-12 text-primary-500" />}
              title="Community Governed"
              description="DAO-based moderation. Token holders vote on flagged content democratically."
            />
            <FeatureCard
              icon={<Globe className="w-12 h-12 text-primary-500" />}
              title="Multi-Chain"
              description="Works on Ethereum, Polygon, and Base. Choose the chain that fits you best."
            />
          </div>
        </div>
      </section>

      {/* Trending Videos */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Trending Now</h2>
            <Link href="/trending" className="text-primary-500 hover:text-primary-400 transition-colors">
              View All →
            </Link>
          </div>
          <VideoGrid limit={8} />
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-dark-100">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatCard number="100K+" label="Videos Uploaded" />
            <StatCard number="500K+" label="Active Viewers" />
            <StatCard number="$1M+" label="Creator Earnings" />
            <StatCard number="95%" label="Content Safety" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center bg-gradient-to-r from-primary-900/30 to-primary-800/30 rounded-2xl p-12 border border-primary-700/50">
            <h2 className="text-4xl font-bold mb-4">Ready to Join the Revolution?</h2>
            <p className="text-xl text-gray-300 mb-8">
              Connect your wallet and start creating or watching decentralized content today.
            </p>
            <Link
              href="/upload"
              className="inline-block px-8 py-4 bg-primary-600 hover:bg-primary-700 rounded-lg text-lg font-semibold transition-all transform hover:scale-105"
            >
              Get Started Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 bg-dark-50 rounded-xl border border-dark-200 hover:border-primary-600 transition-all transform hover:scale-105">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-4xl md:text-5xl font-bold text-primary-500 mb-2">{number}</div>
      <div className="text-gray-400">{label}</div>
    </div>
  );
}
