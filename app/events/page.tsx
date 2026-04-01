"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Calendar, Clock, Trash2, Edit, Users, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { getEventsByHost, deleteEvent, getBookingsByEvent } from '@/lib/data';
import { Event } from '@/lib/types';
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

export default function EventsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [events, setEvents] = useState<Event[]>([]);
  const [bookingCounts, setBookingCounts] = useState<Record<string, number>>({});
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'host') {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  const loadEvents = useCallback(async () => {
    if (!user) return;
    setIsLoadingEvents(true);
    const userEvents = await getEventsByHost(user.id);
    setEvents(userEvents);

    // Load booking counts
    const counts: Record<string, number> = {};
    const bookingsArrays = await Promise.all(userEvents.map(event => getBookingsByEvent(event.id)));
    userEvents.forEach((event, i) => {
      counts[event.id] = bookingsArrays[i].length;
    });
    setBookingCounts(counts);
    setIsLoadingEvents(false);
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'host') {
      loadEvents();
    }
  }, [user, loadEvents]);

  // Refresh when navigating back to this page (e.g. after creating an event)
  useEffect(() => {
    if (user && user.role === 'host') {
      loadEvents();
    }
  }, [pathname]);

  // Refresh on window focus (e.g. switching tabs)
  useEffect(() => {
    const handleFocus = () => {
      if (user && user.role === 'host') {
        loadEvents();
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user, loadEvents]);

  const handleDelete = async (eventId: string) => {
    setDeletingId(eventId);
    const success = await deleteEvent(eventId);
    if (success) {
      toast.success('Event deleted successfully');
      await loadEvents();
    } else {
      toast.error('Failed to delete event');
    }
    setDeletingId(null);
  };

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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Events</h1>
            <p className="text-lg text-gray-600">Create and manage your availability</p>
          </div>
          <Link href="/events/new">
            <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </Link>
        </div>

        {isLoadingEvents ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : events.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
            <CardContent className="text-center py-16">
              <Calendar className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No events yet</h3>
              <p className="text-gray-600 mb-6">Create your first event to start accepting bookings</p>
              <Link href="/events/new">
                <Button className="bg-gradient-to-r from-emerald-600 to-cyan-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Event
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <Card key={event.id} className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg hover:shadow-xl transition-all group">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-xl group-hover:text-emerald-600 transition-colors">
                      {event.title}
                    </CardTitle>
                    <div className="flex gap-1">
                      <Link href={`/events/${event.id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Event</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this event? This will also cancel all associated bookings. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(event.id)}
                              className="bg-red-600 hover:bg-red-700"
                              disabled={deletingId === event.id}
                            >
                              {deletingId === event.id ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</>
                              ) : 'Delete'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2">{event.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>{event.duration} minutes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-cyan-600" />
                    <span>
                      {format(new Date(event.startDate), 'MMM d')} - {format(new Date(event.endDate), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4 text-teal-600" />
                    <span>
                      {event.dailyStartTime} - {event.dailyEndTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4 text-purple-600" />
                    <span>{bookingCounts[event.id] || 0} bookings</span>
                  </div>
                  <Link href={`/events/${event.id}`}>
                    <Button className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500">
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

