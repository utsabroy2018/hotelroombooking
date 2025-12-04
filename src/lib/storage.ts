import { Room, Booking } from '@/types/hotel';

const ROOMS_KEY = 'hotel_rooms';
const BOOKINGS_KEY = 'hotel_bookings';

// Room Operations
export const getRooms = (): Room[] => {
  const data = localStorage.getItem(ROOMS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRooms = (rooms: Room[]): void => {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
};

export const addRoom = (room: Omit<Room, 'id' | 'createdAt' | 'status'>): Room => {
  const rooms = getRooms();
  const newRoom: Room = {
    ...room,
    id: crypto.randomUUID(),
    status: 'available',
    createdAt: new Date().toISOString(),
  };
  rooms.push(newRoom);
  saveRooms(rooms);
  return newRoom;
};

export const updateRoom = (id: string, updates: Partial<Room>): Room | null => {
  const rooms = getRooms();
  const index = rooms.findIndex(r => r.id === id);
  if (index === -1) return null;
  rooms[index] = { ...rooms[index], ...updates };
  saveRooms(rooms);
  return rooms[index];
};

export const deleteRoom = (id: string): boolean => {
  const rooms = getRooms();
  const filtered = rooms.filter(r => r.id !== id);
  if (filtered.length === rooms.length) return false;
  saveRooms(filtered);
  return true;
};

export const getRoomById = (id: string): Room | undefined => {
  return getRooms().find(r => r.id === id);
};

// Booking Operations
export const getBookings = (): Booking[] => {
  const data = localStorage.getItem(BOOKINGS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveBookings = (bookings: Booking[]): void => {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
};

export const addBooking = (booking: Omit<Booking, 'id' | 'createdAt'>): Booking => {
  const bookings = getBookings();
  const newBooking: Booking = {
    ...booking,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  bookings.push(newBooking);
  saveBookings(bookings);
  
  return newBooking;
};

export const updateBooking = (id: string, updates: Partial<Booking>): Booking | null => {
  const bookings = getBookings();
  const index = bookings.findIndex(b => b.id === id);
  if (index === -1) return null;
  bookings[index] = { ...bookings[index], ...updates };
  saveBookings(bookings);
  return bookings[index];
};

export const completeBooking = (id: string): Booking | null => {
  return updateBooking(id, { status: 'completed' });
};

export const cancelBooking = (id: string): Booking | null => {
  return updateBooking(id, { status: 'cancelled' });
};

export const getBookingById = (id: string): Booking | undefined => {
  return getBookings().find(b => b.id === id);
};

export const getActiveBookings = (): Booking[] => {
  return getBookings().filter(b => b.status === 'active');
};

export const getBookingsByRoom = (roomId: string): Booking[] => {
  return getBookings().filter(b => b.roomId === roomId);
};

// Check if a room has conflicting bookings for given dates
export const isRoomAvailableForDates = (
  roomId: string, 
  checkIn: Date, 
  checkOut: Date,
  excludeBookingId?: string
): boolean => {
  const bookings = getBookings().filter(
    b => b.roomId === roomId && b.status === 'active' && b.id !== excludeBookingId
  );
  
  const checkInTime = checkIn.getTime();
  const checkOutTime = checkOut.getTime();
  
  for (const booking of bookings) {
    const bookingCheckIn = new Date(booking.checkIn).getTime();
    const bookingCheckOut = new Date(booking.checkOut).getTime();
    
    // Check for overlap: new booking overlaps if it starts before existing ends AND ends after existing starts
    if (checkInTime < bookingCheckOut && checkOutTime > bookingCheckIn) {
      return false;
    }
  }
  
  return true;
};

// Get booked date ranges for a room
export const getBookedDatesForRoom = (roomId: string): { checkIn: Date; checkOut: Date }[] => {
  return getBookings()
    .filter(b => b.roomId === roomId && b.status === 'active')
    .map(b => ({
      checkIn: new Date(b.checkIn),
      checkOut: new Date(b.checkOut),
    }));
};
