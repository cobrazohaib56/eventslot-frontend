"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar, Clock, Users, Edit } from 'lucide-react';
import Link from 'next/link';
import { getEventById, getBookingsByEvent } from '@/lib/data';
import { Event, Booking } from '@/lib/types';
import { format } from 'date-fns';

export default function EventDetailPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'host') {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && params.id) {
      async function loadEventDetail() {
        const eventData = await getEventById(params.id as string);
        if (eventData) {
          if (eventData.hostId !== user!.id) {
            router.push('/events');
            return;
          }
          setEvent(eventData);
          const eventBookings = await getBookingsByEvent(eventData.id);
          setBookings(eventBookings);
        } else {
          router.push('/events');
        }
      }
      loadEventDetail();
    }
  }, [user, params.id, router]);

  if (isLoading || !user || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const upcomingBookings = bookings.filter(b => new Date(b.startTime) > new Date());
  const pastBookings = bookings.filter(b => new Date(b.startTime) <= new Date());

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/events">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Events
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Details */}
          <div className="lg:col-span-1">
            <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg sticky top-24">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-2xl">{event.title}</CardTitle>
                  <Link href={`/events/${event.id}/edit`}>
                    <Button variant="ghost" size="icon">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
                <CardDescription>{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-5 h-5 text-emerald-600" />
                  <div>
                    <div className="font-medium">Duration</div>
                    <div className="text-muted-foreground">{event.duration} minutes</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-5 h-5 text-cyan-600" />
                  <div>
                    <div className="font-medium">Date Range</div>
                    <div className="text-muted-foreground">
                      {format(new Date(event.startDate), 'MMM d')} - {format(new Date(event.endDate), 'MMM d, yyyy')}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-5 h-5 text-teal-600" />
                  <div>
                    <div className="font-medium">Daily Hours</div>
                    <div className="text-muted-foreground">
                      {event.dailyStartTime} - {event.dailyEndTime}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Users className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="font-medium">Total Bookings</div>
                    <div className="text-muted-foreground">{bookings.length}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bookings List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Bookings */}
            <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle>Upcoming Bookings</CardTitle>
                <CardDescription>
                  {upcomingBookings.length === 0 ? 'No upcoming bookings' : `${upcomingBookings.length} upcoming`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingBookings.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No upcoming bookings yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg p-3">
                            <Users className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{booking.userName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(booking.startTime), 'PPP')}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(booking.startTime), 'p')} - {format(new Date(booking.endTime), 'p')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle>Past Bookings</CardTitle>
                  <CardDescription>{pastBookings.length} completed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pastBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-4 border rounded-lg opacity-60"
                      >
                        <div className="flex items-center gap-4">
                          <div className="bg-gray-300 rounded-lg p-3">
                            <Users className="w-5 h-5 text-gray-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{booking.userName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(booking.startTime), 'PPP')}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(booking.startTime), 'p')} - {format(new Date(booking.endTime), 'p')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

