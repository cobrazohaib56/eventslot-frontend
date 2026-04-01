"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Calendar, Clock, User, CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { getEventById, getAvailableSlotsByEvent, createBooking } from '@/lib/data';
import { Event, TimeSlot } from '@/lib/types';
import { format, isSameDay, startOfDay } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function BookEventPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && params.id) {
      async function loadEventData() {
        const eventData = await getEventById(params.id as string);
        if (eventData) {
          setEvent(eventData);
          const slots = await getAvailableSlotsByEvent(eventData.id);
          setAvailableSlots(slots);

          // Set initial selected date to first available date
          if (slots.length > 0) {
            setSelectedDate(startOfDay(new Date(slots[0].startTime)));
          }
        } else {
          router.push('/browse');
        }
      }
      loadEventData();
    }
  }, [user, params.id, router]);

  const handleBookSlot = (slot: TimeSlot) => {
    setSelectedSlot(slot);
    setShowConfirmDialog(true);
  };

  const confirmBooking = async () => {
    if (!selectedSlot || !user) return;

    setIsBooking(true);
    const result = await createBooking(selectedSlot.id, user.id, user.name);

    if (result.success) {
      toast.success('Booking confirmed!');
      setShowConfirmDialog(false);
      router.push('/bookings');
    } else {
      toast.error(result.error || 'Failed to book slot');
      setShowConfirmDialog(false);
      // Refresh available slots
      if (event) {
        const slots = await getAvailableSlotsByEvent(event.id);
        setAvailableSlots(slots);
      }
    }

    setIsBooking(false);
  };

  if (isLoading || !user || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  // Group slots by date
  const slotsByDate = availableSlots.reduce((acc, slot) => {
    const dateKey = format(new Date(slot.startTime), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(slot);
    return acc;
  }, {} as Record<string, TimeSlot[]>);

  const availableDates = Object.keys(slotsByDate).map(dateStr => new Date(dateStr));
  const slotsForSelectedDate = selectedDate 
    ? slotsByDate[format(selectedDate, 'yyyy-MM-dd')] || []
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/browse">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Details */}
          <div className="lg:col-span-1">
            <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl">{event.title}</CardTitle>
                <CardDescription>{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <User className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="font-medium">Host</div>
                    <div className="text-muted-foreground">{event.hostName}</div>
                  </div>
                </div>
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
                    <div className="font-medium">Available Period</div>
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
              </CardContent>
            </Card>
          </div>

          {/* Date and Time Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Date Selector */}
            <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
              <CardHeader>
                <CardTitle>Select a Date</CardTitle>
                <CardDescription>Choose from available dates</CardDescription>
              </CardHeader>
              <CardContent>
                {availableDates.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No available slots at this time
                  </div>
                ) : (
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2">
                    {availableDates.map((date) => (
                      <Button
                        key={date.toISOString()}
                        variant={selectedDate && isSameDay(date, selectedDate) ? 'default' : 'outline'}
                        className={`h-auto py-3 flex flex-col items-center gap-0.5 ${
                          selectedDate && isSameDay(date, selectedDate)
                            ? 'bg-gradient-to-r from-emerald-600 to-cyan-600'
                            : ''
                        }`}
                        onClick={() => setSelectedDate(date)}
                      >
                        <span className="text-[10px] leading-tight font-medium uppercase">{format(date, 'EEE')}</span>
                        <span className="text-lg font-bold leading-tight">{format(date, 'd')}</span>
                        <span className="text-[10px] leading-tight">{format(date, 'MMM')}</span>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Time Slot Selector */}
            {selectedDate && slotsForSelectedDate.length > 0 && (
              <Card className="bg-white/80 backdrop-blur-xl border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle>Select a Time</CardTitle>
                  <CardDescription>
                    Available slots for {format(selectedDate, 'PPPP')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {slotsForSelectedDate.map((slot) => (
                      <Button
                        key={slot.id}
                        variant="outline"
                        className="hover:bg-emerald-50 hover:border-emerald-600 hover:text-emerald-700"
                        onClick={() => handleBookSlot(slot)}
                      >
                        {format(new Date(slot.startTime), 'p')}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              Confirm Booking
            </AlertDialogTitle>
          </AlertDialogHeader>
          {selectedSlot && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="font-semibold text-emerald-900 mb-3">{event.title}</div>
                <div className="space-y-2 text-sm text-emerald-700">
                  <div><span className="font-medium">Host:</span> {event.hostName}</div>
                  <div><span className="font-medium">Date:</span> {format(new Date(selectedSlot.startTime), 'PPPP')}</div>
                  <div><span className="font-medium">Time:</span> {format(new Date(selectedSlot.startTime), 'p')} - {format(new Date(selectedSlot.endTime), 'p')}</div>
                  <div><span className="font-medium">Duration:</span> {event.duration} minutes</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                Are you sure you want to book this time slot?
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBooking}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBooking}
              disabled={isBooking}
              className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500"
            >
              {isBooking ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Booking...</> : 'Confirm Booking'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

