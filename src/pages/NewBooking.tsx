import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { RoomCard } from '@/components/rooms/RoomCard';
import { BookingForm } from '@/components/booking/BookingForm';
import { BookingInvoice } from '@/components/booking/BookingInvoice';
import { Button } from '@/components/ui/button';
import { Room, Booking } from '@/types/hotel';
import { getRooms, addBooking, getRoomById, isRoomAvailableForDates } from '@/lib/storage';
import { calculateGST } from '@/lib/gst';
import { addDays } from 'date-fns';
import { differenceInDays } from 'date-fns';
import { toast } from 'sonner';
import { ArrowLeft, Printer, DoorOpen, Check } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';

type Step = 'select-room' | 'booking-details' | 'confirmation';

export default function NewBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('select-room');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [selectedCheckIn, setSelectedCheckIn] = useState<Date>(new Date());
  const [selectedCheckOut, setSelectedCheckOut] = useState<Date>(addDays(new Date(), 1));
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRooms(getRooms());
  }, []);

  // Filter rooms that are not in maintenance and check date availability
  const bookableRooms = rooms.filter(r => r.status !== 'maintenance');
  
  const isRoomAvailable = (room: Room) => {
    return isRoomAvailableForDates(room.id, selectedCheckIn, selectedCheckOut);
  };

  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room);
    setStep('booking-details');
  };

  const handleBookingSubmit = (data: { 
    guestName: string; 
    guestPhone: string; 
    guestAddress: string;
    adults: number; 
    children: number; 
    checkIn: Date; 
    checkOut: Date 
  }) => {
    if (!selectedRoom) return;

    const totalDays = Math.max(1, differenceInDays(data.checkOut, data.checkIn));
    const gstCalc = calculateGST(selectedRoom.pricePerDay, totalDays);

    const booking = addBooking({
      roomId: selectedRoom.id,
      guestName: data.guestName,
      guestPhone: data.guestPhone,
      guestAddress: data.guestAddress,
      adults: data.adults,
      children: data.children,
      checkIn: data.checkIn.toISOString(),
      checkOut: data.checkOut.toISOString(),
      totalDays,
      roomPrice: selectedRoom.pricePerDay,
      subtotal: gstCalc.subtotal,
      gstRate: gstCalc.gstRate,
      gstAmount: gstCalc.gstAmount,
      totalAmount: gstCalc.totalAmount,
      status: 'active',
    });

    setCompletedBooking(booking);
    setStep('confirmation');
    toast.success('Booking confirmed successfully!');
  };

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Invoice-${completedBooking?.id.slice(0, 8)}`,
  });

  const handleNewBooking = () => {
    setStep('select-room');
    setSelectedRoom(null);
    setCompletedBooking(null);
    setRooms(getRooms()); // Refresh rooms
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          {step !== 'select-room' && step !== 'confirmation' && (
            <Button variant="ghost" size="icon" onClick={() => setStep('select-room')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">
              {step === 'select-room' && 'Select a Room'}
              {step === 'booking-details' && 'Booking Details'}
              {step === 'confirmation' && 'Booking Confirmed'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {step === 'select-room' && 'Choose an available room for your guest'}
              {step === 'booking-details' && `Room ${selectedRoom?.roomNumber} - ${selectedRoom?.roomName}`}
              {step === 'confirmation' && 'Your booking has been successfully created'}
            </p>
          </div>
        </div>

        {/* Step: Select Room */}
        {step === 'select-room' && (
          <>
            {/* Date Selection for Availability Check */}
            <div className="rounded-xl bg-card p-6 shadow-hotel-md mb-6">
              <h3 className="text-lg font-serif font-semibold mb-4">Select Booking Dates</h3>
              <div className="grid gap-4 sm:grid-cols-2 max-w-md">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Check-in Date</label>
                  <input
                    type="date"
                    value={selectedCheckIn.toISOString().split('T')[0]}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      const date = new Date(e.target.value);
                      setSelectedCheckIn(date);
                      if (date >= selectedCheckOut) {
                        setSelectedCheckOut(addDays(date, 1));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Check-out Date</label>
                  <input
                    type="date"
                    value={selectedCheckOut.toISOString().split('T')[0]}
                    min={addDays(selectedCheckIn, 1).toISOString().split('T')[0]}
                    onChange={(e) => setSelectedCheckOut(new Date(e.target.value))}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                  />
                </div>
              </div>
            </div>

            {bookableRooms.length === 0 ? (
              <div className="text-center py-16 rounded-xl bg-card shadow-hotel-md">
                <DoorOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h2 className="text-xl font-serif font-semibold mb-2">No Rooms Available</h2>
                <p className="text-muted-foreground mb-6">
                  You haven't added any rooms yet.
                </p>
                <Button variant="gold" onClick={() => navigate('/admin/rooms')}>
                  Manage Rooms
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {bookableRooms.map(room => {
                  const available = isRoomAvailable(room);
                  return (
                    <RoomCard
                      key={room.id}
                      room={room}
                      selectable={available}
                      onSelect={available ? handleRoomSelect : undefined}
                      unavailableForDates={!available}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Step: Booking Details */}
        {step === 'booking-details' && selectedRoom && (
          <BookingForm
            room={selectedRoom}
            onSubmit={handleBookingSubmit}
            onCancel={() => setStep('select-room')}
            initialCheckIn={selectedCheckIn}
            initialCheckOut={selectedCheckOut}
          />
        )}

        {/* Step: Confirmation */}
        {step === 'confirmation' && completedBooking && selectedRoom && (
          <div className="space-y-6">
            {/* Success Message */}
            <div className="rounded-xl bg-success/10 border border-success/20 p-6 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success text-success-foreground">
                <Check className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-success">Booking Successful!</h3>
                <p className="text-sm text-muted-foreground">
                  Booking ID: {completedBooking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Invoice */}
            <div className="rounded-xl border shadow-hotel-md overflow-hidden">
              <BookingInvoice ref={invoiceRef} booking={completedBooking} room={selectedRoom} />
            </div>

            {/* Actions */}
            <div className="flex gap-4 justify-center no-print">
              <Button variant="outline" size="lg" onClick={handleNewBooking}>
                New Booking
              </Button>
              <Button variant="gold" size="lg" onClick={() => handlePrint()}>
                <Printer className="h-5 w-5 mr-2" />
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
