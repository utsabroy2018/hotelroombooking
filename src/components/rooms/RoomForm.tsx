import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Room } from '@/types/hotel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const roomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  roomName: z.string().min(1, 'Room name is required'),
  adultsCapacity: z.number().min(1, 'At least 1 adult capacity required'),
  childrenCapacity: z.number().min(0, 'Cannot be negative'),
  pricePerDay: z.number().min(1, 'Price must be greater than 0'),
});

type RoomFormData = z.infer<typeof roomSchema>;

interface RoomFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { roomNumber: string; roomName: string; capacity: { adults: number; children: number }; pricePerDay: number }) => void;
  initialData?: Room;
}

export function RoomForm({ open, onClose, onSubmit, initialData }: RoomFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    defaultValues: initialData
      ? {
          roomNumber: initialData.roomNumber,
          roomName: initialData.roomName,
          adultsCapacity: initialData.capacity.adults,
          childrenCapacity: initialData.capacity.children,
          pricePerDay: initialData.pricePerDay,
        }
      : {
          roomNumber: '',
          roomName: '',
          adultsCapacity: 2,
          childrenCapacity: 0,
          pricePerDay: 1000,
        },
  });

  const handleFormSubmit = (data: RoomFormData) => {
    onSubmit({
      roomNumber: data.roomNumber,
      roomName: data.roomName,
      capacity: {
        adults: data.adultsCapacity,
        children: data.childrenCapacity,
      },
      pricePerDay: data.pricePerDay,
    });
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {initialData ? 'Edit Room' : 'Add New Room'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="roomNumber">Room Number</Label>
              <Input
                id="roomNumber"
                placeholder="e.g., 101"
                {...register('roomNumber')}
              />
              {errors.roomNumber && (
                <p className="text-sm text-destructive">{errors.roomNumber.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roomName">Room Name</Label>
              <Input
                id="roomName"
                placeholder="e.g., Deluxe Suite"
                {...register('roomName')}
              />
              {errors.roomName && (
                <p className="text-sm text-destructive">{errors.roomName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="adultsCapacity">Adults Capacity</Label>
              <Input
                id="adultsCapacity"
                type="number"
                min={1}
                {...register('adultsCapacity', { valueAsNumber: true })}
              />
              {errors.adultsCapacity && (
                <p className="text-sm text-destructive">{errors.adultsCapacity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="childrenCapacity">Children Capacity</Label>
              <Input
                id="childrenCapacity"
                type="number"
                min={0}
                {...register('childrenCapacity', { valueAsNumber: true })}
              />
              {errors.childrenCapacity && (
                <p className="text-sm text-destructive">{errors.childrenCapacity.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pricePerDay">Price Per Day (₹)</Label>
            <Input
              id="pricePerDay"
              type="number"
              min={1}
              {...register('pricePerDay', { valueAsNumber: true })}
            />
            {errors.pricePerDay && (
              <p className="text-sm text-destructive">{errors.pricePerDay.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" disabled={isSubmitting}>
              {initialData ? 'Update Room' : 'Add Room'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
