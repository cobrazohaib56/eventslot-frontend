"use client";

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Calendar, LogOut, LayoutDashboard, CalendarDays, BookOpen } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="border-b bg-white/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <div className="bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg p-2 group-hover:scale-110 transition-transform">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                EventSlot
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <Link href="/dashboard">
                <Button
                  variant={pathname === '/dashboard' ? 'default' : 'ghost'}
                  size="sm"
                  className={pathname === '/dashboard' ? 'bg-gradient-to-r from-emerald-600 to-cyan-600' : ''}
                >
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </Link>

              {user.role === 'host' ? (
                <Link href="/events">
                  <Button
                    variant={pathname.startsWith('/events') ? 'default' : 'ghost'}
                    size="sm"
                    className={pathname.startsWith('/events') ? 'bg-gradient-to-r from-emerald-600 to-cyan-600' : ''}
                  >
                    <CalendarDays className="w-4 h-4 mr-2" />
                    My Events
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/browse">
                    <Button
                      variant={pathname === '/browse' ? 'default' : 'ghost'}
                      size="sm"
                      className={pathname === '/browse' ? 'bg-gradient-to-r from-emerald-600 to-cyan-600' : ''}
                    >
                      <CalendarDays className="w-4 h-4 mr-2" />
                      Browse Events
                    </Button>
                  </Link>
                  <Link href="/bookings">
                    <Button
                      variant={pathname === '/bookings' ? 'default' : 'ghost'}
                      size="sm"
                      className={pathname === '/bookings' ? 'bg-gradient-to-r from-emerald-600 to-cyan-600' : ''}
                    >
                      <BookOpen className="w-4 h-4 mr-2" />
                      My Bookings
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar>
                  <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-cyan-500 text-white">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-emerald-600 font-medium capitalize">{user.role}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                <LogOut className="w-4 h-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}

