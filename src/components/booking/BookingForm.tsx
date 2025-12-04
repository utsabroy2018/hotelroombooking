import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, differenceInDays, addDays } from 'date-fns';
import { Room } from '@/types/hotel';
import { calculateGST, formatCurrency } from '@/lib/gst';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

const bookingSchema = z.object({
  guestName: z.string().min(1, 'Guest name is required').max(100, 'Name too long'),
  guestPhone: z.string().min(10, 'Valid phone number required').max(15, 'Phone number too long'),
  guestAddress: z.string().min(1, 'Address is required').max(500, 'Address too long'),
  adults: z.number().min(1, 'At least 1 adult required'),
  children: z.number().min(0, 'Cannot be negative'),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  room: Room;
  onSubmit: (data: BookingFormData & { checkIn: Date; checkOut: Date }) => void;
  onCancel: () => void;
  initialCheckIn?: Date;
  initialCheckOut?: Date;
}

export function BookingForm({ room, onSubmit, onCancel, initialCheckIn, initialCheckOut }: BookingFormProps) {
  const [checkIn, setCheckIn] = useState<Date>(initialCheckIn || new Date());
  const [checkOut, setCheckOut] = useState<Date>(initialCheckOut || addDays(new Date(), 1));
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      guestName: '',
      guestPhone: '',
      guestAddress: '',
      adults: 1,
      children: 0,
    },
  });

  const adults = watch('adults');
  const children = watch('children');

  const totalDays = Math.max(1, differenceInDays(checkOut, checkIn));
  const gstCalculation = calculateGST(room.pricePerDay, totalDays);

  const isCapacityValid = adults <= room.capacity.adults && children <= room.capacity.children;

  const handleFormSubmit = (data: BookingFormData) => {
    if (!isCapacityValid) return;
    onSubmit({ ...data, checkIn, checkOut });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Form Section */}
      <div className="space-y-6">
        <div className="rounded-xl bg-card p-6 shadow-hotel-md">
          <h3 className="text-lg font-serif font-semibold mb-4">Guest Details</h3>
          
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="guestName">Guest Name *</Label>
              <Input
                id="guestName"
                placeholder="Full name as per ID"
                {...register('guestName')}
              />
              {errors.guestName && (
                <p className="text-sm text-destructive">{errors.guestName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="guestPhone">Phone Number *</Label>
              <Input
                id="guestPhone"
                placeholder="10-digit mobile number"
                {...register('guestPhone')}
              />
              {errors.guestPhone && (
                <p className="text-sm text-destructive">{errors.guestPhone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="guestAddress">Address *</Label>
              <Input
                id="guestAddress"
                placeholder="Full address"
                {...register('guestAddress')}
              />
              {errors.guestAddress && (
                <p className="text-sm text-destructive">{errors.guestAddress.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="adults">Adults *</Label>
                <Input
                  id="adults"
                  type="number"
                  min={1}
                  max={room.capacity.adults}
                  {...register('adults', { valueAsNumber: true })}
                />
                {errors.adults && (
                  <p className="text-sm text-destructive">{errors.adults.message}</p>
                )}
                {adults > room.capacity.adults && (
                  <p className="text-sm text-destructive">Max {room.capacity.adults} adults</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="children">Children</Label>
                <Input
                  id="children"
                  type="number"
                  min={0}
                  max={room.capacity.children}
                  {...register('children', { valueAsNumber: true })}
                />
                {errors.children && (
                  <p className="text-sm text-destructive">{errors.children.message}</p>
                )}
                {children > room.capacity.children && (
                  <p className="text-sm text-destructive">Max {room.capacity.children} children</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Check-in Date & Time</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(checkIn, 'PPP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkIn}
                      onSelect={(date) => date && setCheckIn(date)}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Check-out Date & Time</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(checkOut, 'PPP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkOut}
                      onSelect={(date) => date && setCheckOut(date)}
                      disabled={(date) => date <= checkIn}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="gold" 
                className="flex-1"
                disabled={!isCapacityValid}
              >
                Confirm Booking
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Pricing Summary */}
      <div className="space-y-6">
        <div className="rounded-xl bg-card p-6 shadow-hotel-md">
          <h3 className="text-lg font-serif font-semibold mb-4">Booking Summary</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b">
              <div>
                <p className="font-semibold">{room.roomName}</p>
                <p className="text-sm text-muted-foreground">Room {room.roomNumber}</p>
              </div>
              <p className="text-hotel-gold font-semibold">{formatCurrency(room.pricePerDay)}/day</p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Check-in</span>
                <span>{format(checkIn, 'dd MMM yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Check-out</span>
                <span>{format(checkOut, 'dd MMM yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration</span>
                <span>{totalDays} {totalDays === 1 ? 'Night' : 'Nights'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* GST Breakdown */}
        <div className="rounded-xl bg-primary/5 p-6 shadow-hotel-md border border-primary/10">
          <h3 className="text-lg font-serif font-semibold mb-4 flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-hotel-gold" />
            Price Breakdown
          </h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Room Charges ({totalDays} × {formatCurrency(room.pricePerDay)})</span>
              <span>{formatCurrency(gstCalculation.subtotal)}</span>
            </div>
            
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>CGST @ {gstCalculation.gstRate / 2}%</span>
                <span>{formatCurrency(gstCalculation.cgst)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>SGST @ {gstCalculation.gstRate / 2}%</span>
                <span>{formatCurrency(gstCalculation.sgst)}</span>
              </div>
            </div>
            
            <div className="border-t pt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount</span>
                <span className="text-hotel-gold">{formatCurrency(gstCalculation.totalAmount)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                (Inclusive of {gstCalculation.gstRate}% GST)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
