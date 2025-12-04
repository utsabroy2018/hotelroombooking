import { useState, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { BookingInvoice } from '@/components/booking/BookingInvoice';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Booking, Room } from '@/types/hotel';
import { getBookings, getRooms, completeBooking, cancelBooking, getRoomById } from '@/lib/storage';
import { formatCurrency } from '@/lib/gst';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Search, Printer, CheckCircle, XCircle, Eye, FileText } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';

export default function AllBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'complete' | 'cancel'; booking: Booking } | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBookings(getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setRooms(getRooms());
  }, []);

  const filteredBookings = bookings.filter(booking => {
    const room = rooms.find(r => r.id === booking.roomId);
    const searchLower = searchQuery.toLowerCase();
    return (
      booking.guestName.toLowerCase().includes(searchLower) ||
      booking.guestPhone.includes(searchQuery) ||
      room?.roomNumber.toLowerCase().includes(searchLower) ||
      booking.id.toLowerCase().includes(searchLower)
    );
  });

  const handleComplete = (booking: Booking) => {
    completeBooking(booking.id);
    setBookings(getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setRooms(getRooms());
    toast.success('Booking marked as completed');
    setConfirmAction(null);
  };

  const handleCancel = (booking: Booking) => {
    cancelBooking(booking.id);
    setBookings(getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setRooms(getRooms());
    toast.success('Booking cancelled');
    setConfirmAction(null);
  };

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Invoice-${selectedBooking?.id.slice(0, 8)}`,
  });

  const getStatusBadge = (status: Booking['status']) => {
    const variants = {
      active: 'warning',
      completed: 'success',
      cancelled: 'destructive',
    } as const;
    return <Badge variant={variants[status]} className="capitalize">{status}</Badge>;
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">All Bookings</h1>
            <p className="text-muted-foreground mt-1">View and manage all room bookings</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by guest name, phone, room number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Bookings Table */}
        <div className="rounded-xl bg-card shadow-hotel-md overflow-hidden">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {searchQuery ? 'No bookings match your search' : 'No bookings yet'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => {
                  const room = rooms.find(r => r.id === booking.roomId);
                  return (
                    <TableRow key={booking.id} className="animate-fade-in">
                      <TableCell className="font-mono text-sm">
                        {booking.id.slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.guestName}</p>
                          <p className="text-xs text-muted-foreground">{booking.guestPhone}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">Room {room?.roomNumber}</p>
                          <p className="text-xs text-muted-foreground">{room?.roomName}</p>
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(booking.checkIn), 'dd MMM yyyy')}</TableCell>
                      <TableCell>{format(new Date(booking.checkOut), 'dd MMM yyyy')}</TableCell>
                      <TableCell className="font-semibold text-hotel-gold">
                        {formatCurrency(booking.totalAmount)}
                      </TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowInvoice(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {booking.status === 'active' && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-success hover:text-success"
                                onClick={() => setConfirmAction({ type: 'complete', booking })}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setConfirmAction({ type: 'cancel', booking })}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Invoice Dialog */}
        <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif">Booking Invoice</DialogTitle>
            </DialogHeader>
            {selectedBooking && (
              <>
                <BookingInvoice
                  ref={invoiceRef}
                  booking={selectedBooking}
                  room={rooms.find(r => r.id === selectedBooking.roomId)!}
                />
                <div className="flex justify-end mt-4">
                  <Button variant="gold" onClick={() => handlePrint()}>
                    <Printer className="h-4 w-4 mr-2" />
                    Print Invoice
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Confirm Action Dialog */}
        <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmAction?.type === 'complete' ? 'Complete Booking?' : 'Cancel Booking?'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirmAction?.type === 'complete'
                  ? 'This will mark the booking as completed and make the room available again.'
                  : 'This will cancel the booking and make the room available again. This action cannot be undone.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Go Back</AlertDialogCancel>
              <AlertDialogAction
                className={confirmAction?.type === 'cancel' ? 'bg-destructive hover:bg-destructive/90' : ''}
                onClick={() => {
                  if (confirmAction?.type === 'complete') {
                    handleComplete(confirmAction.booking);
                  } else if (confirmAction?.type === 'cancel') {
                    handleCancel(confirmAction.booking);
                  }
                }}
              >
                {confirmAction?.type === 'complete' ? 'Complete' : 'Cancel Booking'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
