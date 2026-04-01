export type UserRole = 'host' | 'user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Event {
  id: string;
  hostId: string;
  hostName: string;
  title: string;
  description: string;
  duration: number; // in minutes
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  dailyStartTime: string; // HH:mm format
  dailyEndTime: string; // HH:mm format
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  eventId: string;
  startTime: string; // ISO datetime string
  endTime: string; // ISO datetime string
  isBooked: boolean;
  bookedBy?: string; // user id
  bookedByName?: string;
}

export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  hostName: string;
  slotId: string;
  userId: string;
  userName: string;
  startTime: string;
  endTime: string;
  createdAt: string;
}

