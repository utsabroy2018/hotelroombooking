import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Room, Booking } from '@/types/hotel';
import { getRooms, getActiveBookings, getBookings } from '@/lib/storage';
import { formatCurrency } from '@/lib/gst';
import { format } from 'date-fns';
import { 
  DoorOpen, 
  CalendarCheck, 
  IndianRupee, 
  Users,
  CalendarPlus,
  ArrowRight
} from 'lucide-react';

export default function Dashboard() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);

  useEffect(() => {
    setRooms(getRooms());
    setBookings(getBookings());
    setActiveBookings(getActiveBookings());
  }, []);

  const availableRooms = rooms.filter(r => r.status === 'available').length;
  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalGuests = activeBookings.reduce((sum, b) => sum + b.adults + b.children, 0);

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back! Here's your hotel overview.</p>
          </div>
          <Link to="/booking">
            <Button variant="gold" size="lg">
              <CalendarPlus className="h-5 w-5 mr-2" />
              New Booking
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Available Rooms"
            value={availableRooms}
            subtitle={`of ${rooms.length} total rooms`}
            icon={<DoorOpen className="h-6 w-6" />}
            variant="success"
          />
          <StatsCard
            title="Active Bookings"
            value={activeBookings.length}
            subtitle={`${occupiedRooms} rooms occupied`}
            icon={<CalendarCheck className="h-6 w-6" />}
            variant="warning"
          />
          <StatsCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            subtitle="All time earnings"
            icon={<IndianRupee className="h-6 w-6" />}
            variant="gold"
          />
          <StatsCard
            title="Current Guests"
            value={totalGuests}
            subtitle="Staying tonight"
            icon={<Users className="h-6 w-6" />}
            variant="default"
          />
        </div>

        {/* Quick Actions & Recent Bookings */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Room Status */}
          <div className="lg:col-span-2 rounded-xl bg-card p-6 shadow-hotel-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-semibold">Room Status</h2>
              <Link to="/admin/rooms">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {rooms.length === 0 ? (
              <div className="text-center py-12">
                <DoorOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No rooms added yet.</p>
                <Link to="/admin/rooms">
                  <Button variant="gold" className="mt-4">
                    Add Your First Room
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {rooms.slice(0, 4).map(room => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Bookings */}
          <div className="rounded-xl bg-card p-6 shadow-hotel-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-semibold">Active Bookings</h2>
              <Link to="/bookings">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {activeBookings.length === 0 ? (
              <div className="text-center py-8">
                <CalendarCheck className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No active bookings</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeBookings.slice(0, 5).map(booking => {
                  const room = rooms.find(r => r.id === booking.roomId);
                  return (
                    <div 
                      key={booking.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 animate-slide-in"
                    >
                      <div>
                        <p className="font-medium text-sm">{booking.guestName}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {room?.roomNumber} • {format(new Date(booking.checkOut), 'dd MMM')}
                        </p>
                      </div>
                      <Badge variant="warning" className="text-xs">Active</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
