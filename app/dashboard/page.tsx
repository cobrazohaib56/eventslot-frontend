"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, Users, Plus, CalendarDays, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { getEventsByHost, getBookingsByEvent, getBookingsByUser } from '@/lib/data';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ total: 0, upcoming: 0 });
  const [recentItems, setRecentItems] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      async function loadDashboard() {
        if (user!.role === 'host') {
          // Load host stats
          const events = await getEventsByHost(user!.id);
          const bookingsArrays = await Promise.all(events.map(event => getBookingsByEvent(event.id)));
          const allBookings = bookingsArrays.flat();
          const now = new Date();
          const upcoming = allBookings.filter(b => new Date(b.startTime) > now);

          setStats({
            total: events.length,
            upcoming: upcoming.length,
          });

          setRecentItems(upcoming.slice(0, 5));
        } else {
          // Load user stats
          const bookings = await getBookingsByUser(user!.id);
          const now = new Date();
          const upcoming = bookings.filter(b => new Date(b.startTime) > now);

          setStats({
            total: bookings.length,
            upcoming: upcoming.length,
          });

          setRecentItems(upcoming.slice(0, 5));
        }
      }
      loadDashboard();
    }
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-lg text-gray-600">
            {user.role === 'host' 
              ? 'Manage your events and view upcoming bookings' 
              : 'Browse events and manage your appointments'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {user.role === 'host' ? 'Total Events' : 'Total Bookings'}
              </CardTitle>
              <Calendar className="w-5 h-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Upcoming {user.role === 'host' ? 'Bookings' : 'Appointments'}
              </CardTitle>
              <Clock className="w-5 h-5 text-cyan-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.upcoming}</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-white/90">
                Quick Action
              </CardTitle>
              <Users className="w-5 h-5 text-white/90" />
            </CardHeader>
            <CardContent>
              {user.role === 'host' ? (
                <Link href="/events/new">
                  <Button className="w-full bg-white text-emerald-600 hover:bg-white/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                </Link>
              ) : (
                <Link href="/browse">
                  <Button className="w-full bg-white text-cyan-600 hover:bg-white/90">
                    <CalendarDays className="w-4 h-4 mr-2" />
                    Browse Events
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">
              {user.role === 'host' ? 'Upcoming Bookings' : 'Your Upcoming Appointments'}
            </CardTitle>
            <CardDescription>
              {recentItems.length === 0 
                ? user.role === 'host' 
                  ? 'No upcoming bookings yet' 
                  : 'No upcoming appointments yet'
                : `Next ${recentItems.length} ${user.role === 'host' ? 'bookings' : 'appointments'}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentItems.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">
                  {user.role === 'host' 
                    ? 'Create your first event to start receiving bookings' 
                    : 'Browse events to make your first booking'}
                </p>
                {user.role === 'host' ? (
                  <Link href="/events/new">
                    <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Event
                    </Button>
                  </Link>
                ) : (
                  <Link href="/browse">
                    <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600">
                      <CalendarDays className="w-4 h-4 mr-2" />
                      Browse Events
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {recentItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg p-3">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {user.role === 'host' ? item.userName : item.eventTitle}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {user.role === 'host' ? item.eventTitle : `with ${item.hostName}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          {format(new Date(item.startTime), 'PPP p')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

