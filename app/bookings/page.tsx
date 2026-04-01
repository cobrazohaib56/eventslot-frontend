"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, User, Trash2, CalendarDays, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { getBookingsByUser, cancelBooking } from '@/lib/data';
import { Booking } from '@/lib/types';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function BookingsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role === 'host') {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === 'user') {
      loadBookings();
    }
  }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    setIsLoadingBookings(true);
    const userBookings = await getBookingsByUser(user.id);
    setBookings(userBookings);
    setIsLoadingBookings(false);
  };

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    const success = await cancelBooking(bookingId);
    if (success) {
      toast.success('Booking cancelled successfully');
      await loadBookings();
    } else {
      toast.error('Failed to cancel booking');
    }
    setCancellingId(null);
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const now = new Date();
  const upcomingBookings = bookings.filter(b => new Date(b.startTime) > now);
  const pastBookings = bookings.filter(b => new Date(b.startTime) <= now);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Bookings</h1>
            <p className="text-lg text-gray-600">Manage your appointments</p>
          </div>
          <Link href="/browse">
            <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 shadow-lg">
              <CalendarDays className="w-4 h-4 mr-2" />
              Browse Events
            </Button>
          </Link>
        </div>

        {isLoadingBookings ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : bookings.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
            <CardContent className="text-center py-16">
              <Calendar className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-6">Browse events to make your first booking</p>
              <Link href="/browse">
                <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600">
                  <CalendarDays className="w-4 h-4 mr-2" />
                  Browse Events
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* Upcoming Bookings */}
            {upcomingBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Upcoming Appointments</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingBookings.map((booking) => (
                    <Card key={booking.id} className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg hover:shadow-xl transition-all">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-xl">{booking.eventTitle}</CardTitle>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to cancel this booking? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleCancel(booking.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                  disabled={cancellingId === booking.id}
                                >
                                  {cancellingId === booking.id ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Cancelling...</>
                                  ) : 'Cancel Booking'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                        <CardDescription>with {booking.hostName}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-emerald-600" />
                          <span>{format(new Date(booking.startTime), 'PPPP')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-cyan-600" />
                          <span>
                            {format(new Date(booking.startTime), 'p')} - {format(new Date(booking.endTime), 'p')}
                          </span>
                        </div>
                        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <p className="text-xs text-emerald-700 font-medium">
                            Booked on {format(new Date(booking.createdAt), 'PPP')}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Past Appointments</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastBookings.map((booking) => (
                    <Card key={booking.id} className="bg-white/60 backdrop-blur-xl border-white/20 shadow-lg opacity-75">
                      <CardHeader>
                        <CardTitle className="text-xl">{booking.eventTitle}</CardTitle>
                        <CardDescription>with {booking.hostName}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span>{format(new Date(booking.startTime), 'PPPP')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>
                            {format(new Date(booking.startTime), 'p')} - {format(new Date(booking.endTime), 'p')}
                          </span>
                        </div>
                        <div className="mt-4 p-3 bg-gray-100 border border-gray-200 rounded-lg">
                          <p className="text-xs text-gray-600 font-medium">Completed</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

