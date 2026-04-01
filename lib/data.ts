import { Event, TimeSlot, Booking } from './types';
import { getToken } from './auth-context';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_URL}${path}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });
    return res;
  } catch (error) {
    console.error(`API request failed: ${options.method || 'GET'} ${url}`, error);
    throw error;
  }
}

// Event Management
export async function getEvents(): Promise<Event[]> {
  const res = await apiFetch('/events');
  if (!res.ok) return [];
  return res.json();
}

export async function getEventById(id: string): Promise<Event | null> {
  const res = await apiFetch(`/events/${id}`);
  if (!res.ok) return null;
  return res.json();
}

export async function getEventsByHost(hostId: string): Promise<Event[]> {
  // Backend uses JWT to determine host, hostId param kept for compatibility
  const res = await apiFetch('/events/host/my-events');
  if (!res.ok) return [];
  return res.json();
}

export async function createEvent(event: Omit<Event, 'id' | 'createdAt'>): Promise<Event> {
  const res = await apiFetch('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  });

  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to create event');
  }

  return res.json();
}

export async function updateEvent(id: string, updates: Partial<Event>): Promise<Event | null> {
  const res = await apiFetch(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });

  if (!res.ok) return null;
  return res.json();
}

export async function deleteEvent(id: string): Promise<boolean> {
  const res = await apiFetch(`/events/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok) return false;
  const data = await res.json();
  return data.success;
}

// Time Slot Management
export async function getSlotsByEvent(eventId: string): Promise<TimeSlot[]> {
  const res = await apiFetch(`/events/${eventId}/slots`);
  if (!res.ok) return [];
  return res.json();
}

export async function getAvailableSlotsByEvent(eventId: string): Promise<TimeSlot[]> {
  const res = await apiFetch(`/events/${eventId}/slots/available`);
  if (!res.ok) return [];
  return res.json();
}

// Booking Management
export async function getBookingsByUser(userId: string): Promise<Booking[]> {
  // Backend uses JWT to determine user, userId param kept for compatibility
  const res = await apiFetch('/bookings/my');
  if (!res.ok) return [];
  return res.json();
}

export async function getBookingsByEvent(eventId: string): Promise<Booking[]> {
  const res = await apiFetch(`/bookings/event/${eventId}`);
  if (!res.ok) return [];
  return res.json();
}

export async function createBooking(
  slotId: string,
  userId: string,
  userName: string
): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  try {
    const res = await apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify({ slotId }),
    });

    const data = await res.json();
    return data;
  } catch (error) {
    return { success: false, error: 'Network error. Please check your connection.' };
  }
}

export async function cancelBooking(bookingId: string): Promise<boolean> {
  const res = await apiFetch(`/bookings/${bookingId}`, {
    method: 'DELETE',
  });

  if (!res.ok) return false;
  const data = await res.json();
  return data.success;
}
