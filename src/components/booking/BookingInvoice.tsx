import { forwardRef } from 'react';
import { format } from 'date-fns';
import { Booking, Room } from '@/types/hotel';
import { formatCurrency } from '@/lib/gst';
import { Hotel } from 'lucide-react';

interface BookingInvoiceProps {
  booking: Booking;
  room: Room;
}

export const BookingInvoice = forwardRef<HTMLDivElement, BookingInvoiceProps>(
  ({ booking, room }, ref) => {
    const cgst = booking.gstAmount / 2;
    const sgst = booking.gstAmount / 2;

    return (
      <div ref={ref} className="bg-white p-8 max-w-2xl mx-auto print:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-primary pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
              <Hotel className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-primary">Hotel Manager</h1>
              <p className="text-sm text-muted-foreground">Room Booking System</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">INVOICE</p>
            <p className="text-sm text-muted-foreground">#{booking.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">BILL TO</h3>
            <p className="font-semibold">{booking.guestName}</p>
            <p className="text-sm text-muted-foreground">{booking.guestPhone}</p>
            <p className="text-sm text-muted-foreground">{booking.guestAddress}</p>
          </div>
          <div className="text-right">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">BOOKING DETAILS</h3>
            <p className="text-sm"><span className="text-muted-foreground">Date:</span> {format(new Date(booking.createdAt), 'dd MMM yyyy')}</p>
            <p className="text-sm"><span className="text-muted-foreground">Check-in:</span> {format(new Date(booking.checkIn), 'dd MMM yyyy')}</p>
            <p className="text-sm"><span className="text-muted-foreground">Check-out:</span> {format(new Date(booking.checkOut), 'dd MMM yyyy')}</p>
          </div>
        </div>

        {/* Room Details Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="border-b-2 border-primary">
              <th className="text-left py-3 font-semibold">Description</th>
              <th className="text-center py-3 font-semibold">Guests</th>
              <th className="text-center py-3 font-semibold">Nights</th>
              <th className="text-right py-3 font-semibold">Rate</th>
              <th className="text-right py-3 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-4">
                <p className="font-medium">{room.roomName}</p>
                <p className="text-sm text-muted-foreground">Room No. {room.roomNumber}</p>
              </td>
              <td className="text-center py-4">
                <p>{booking.adults} Adults</p>
                {booking.children > 0 && <p className="text-sm text-muted-foreground">{booking.children} Children</p>}
              </td>
              <td className="text-center py-4">{booking.totalDays}</td>
              <td className="text-right py-4">{formatCurrency(booking.roomPrice)}</td>
              <td className="text-right py-4">{formatCurrency(booking.subtotal)}</td>
            </tr>
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(booking.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">CGST @ {booking.gstRate / 2}%</span>
              <span>{formatCurrency(cgst)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">SGST @ {booking.gstRate / 2}%</span>
              <span>{formatCurrency(sgst)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t-2 border-primary pt-2 mt-2">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t text-center text-sm text-muted-foreground">
          <p>Thank you for staying with us!</p>
          <p className="mt-1">This is a computer generated invoice.</p>
        </div>
      </div>
    );
  }
);

BookingInvoice.displayName = 'BookingInvoice';
