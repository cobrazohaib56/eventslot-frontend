"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Users, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (user) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-400 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="flex flex-col items-center justify-center min-h-screen px-6 py-20">
          {/* Logo/Icon */}
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full blur-2xl opacity-60 animate-pulse"></div>
            <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-full p-8 shadow-2xl">
              <Calendar className="w-20 h-20 text-white" strokeWidth={1.5} />
            </div>
          </div>

          {/* App Name */}
          <h1 className="text-7xl md:text-8xl font-bold mb-6 text-center">
            <span className="bg-gradient-to-r from-white via-cyan-100 to-emerald-100 bg-clip-text text-transparent">
              EventSlot
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-2xl md:text-3xl text-white/90 font-light mb-8 text-center max-w-3xl">
            Conflict-free appointment booking made simple
          </p>

          <p className="text-lg text-white/80 mb-12 text-center max-w-2xl">
            Hosts control availability. Users self-serve schedule. Zero double bookings.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mb-20">
            <Link href="/register">
              <Button className="px-8 py-6 text-lg bg-white text-emerald-600 hover:bg-white/90 shadow-2xl hover:shadow-white/20 transform hover:scale-105 transition-all duration-300">
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button className="px-8 py-6 text-lg bg-white/10 backdrop-blur-xl border-2 border-white/20 text-white hover:bg-white/20 hover:border-white/30 shadow-xl transform hover:scale-105 transition-all duration-300">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
            <div className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full w-14 h-14 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Smart Scheduling</h3>
              <p className="text-white/70">Automatic time slot generation from your availability windows</p>
            </div>

            <div className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-gradient-to-br from-cyan-400 to-blue-400 rounded-full w-14 h-14 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Self-Service Booking</h3>
              <p className="text-white/70">Clients book instantly without back-and-forth messaging</p>
            </div>

            <div className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-gradient-to-br from-teal-400 to-emerald-400 rounded-full w-14 h-14 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Zero Conflicts</h3>
              <p className="text-white/70">Transaction-safe booking prevents double bookings</p>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="py-20 px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-16">
              How It Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* For Hosts */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
                <div className="bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full w-12 h-12 flex items-center justify-center mb-6">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-6">For Hosts</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">Create events with your availability windows</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">System generates bookable time slots automatically</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">View and manage all your bookings in one place</p>
                  </div>
                </div>
              </div>

              {/* For Users */}
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
                <div className="bg-gradient-to-br from-cyan-400 to-blue-400 rounded-full w-12 h-12 flex items-center justify-center mb-6">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-6">For Users</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-cyan-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">Browse available events from various hosts</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-cyan-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">Pick a date and time that works for you</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-cyan-300 mt-1 flex-shrink-0" />
                    <p className="text-white/80">Book instantly with immediate confirmation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="py-20 px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            Join EventSlot today and experience hassle-free appointment scheduling
          </p>
          <Link href="/register">
            <Button className="px-10 py-7 text-xl bg-white text-emerald-600 hover:bg-white/90 shadow-2xl hover:shadow-white/20 transform hover:scale-105 transition-all duration-300">
              Create Your Account
              <ArrowRight className="w-6 h-6 ml-3" />
            </Button>
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        .animate-pulse {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .delay-500 {
          animation-delay: 0.5s;
        }
        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}

