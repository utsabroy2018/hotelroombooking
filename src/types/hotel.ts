export interface Room {
  id: string;
  roomNumber: string;
  roomName: string;
  capacity: {
    adults: number;
    children: number;
  };
  pricePerDay: number;
  status: 'available' | 'occupied' | 'maintenance';
  createdAt: string;
}

export interface Booking {
  id: string;
  roomId: string;
  guestName: string;
  guestPhone: string;
  guestAddress: string;
  adults: number;
  children: number;
  checkIn: string;
  checkOut: string;
  totalDays: number;
  roomPrice: number;
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface GSTCalculation {
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
}
