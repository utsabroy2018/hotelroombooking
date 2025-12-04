import { Room } from '@/types/hotel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, IndianRupee, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/gst';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  room: Room;
  onEdit?: (room: Room) => void;
  onDelete?: (room: Room) => void;
  onSelect?: (room: Room) => void;
  selectable?: boolean;
  unavailableForDates?: boolean;
}

export function RoomCard({ room, onEdit, onDelete, onSelect, selectable, unavailableForDates }: RoomCardProps) {
  const statusVariant = {
    available: 'available',
    occupied: 'occupied',
    maintenance: 'maintenance',
  } as const;

  const isClickable = selectable && !unavailableForDates;

  return (
    <div 
      className={cn(
        "group relative overflow-hidden rounded-xl bg-card p-5 shadow-hotel-md transition-all duration-300 animate-scale-in",
        isClickable && "cursor-pointer hover:shadow-hotel-lg hover:-translate-y-1",
        unavailableForDates && "opacity-60"
      )}
      onClick={() => isClickable && onSelect?.(room)}
    >
      {/* Room Number Badge */}
      <div className="absolute top-0 right-0 rounded-bl-xl rounded-tr-xl bg-primary px-4 py-2">
        <span className="font-serif font-bold text-primary-foreground">{room.roomNumber}</span>
      </div>

      <div className="pr-16">
        <h3 className="text-lg font-serif font-semibold text-foreground">{room.roomName}</h3>
        {unavailableForDates ? (
          <Badge variant="destructive" className="mt-2">
            Not Available for Selected Dates
          </Badge>
        ) : (
          <Badge variant={statusVariant[room.status]} className="mt-2 capitalize">
            {room.status}
          </Badge>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{room.capacity.adults} Adults, {room.capacity.children} Children</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-hotel-gold">
          <IndianRupee className="h-4 w-4" />
          <span>{formatCurrency(room.pricePerDay)}/day</span>
        </div>
      </div>

      {/* Action buttons */}
      {(onEdit || onDelete) && (
        <div className="mt-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onEdit(room); }}>
              <Pencil className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
          {onDelete && (
            <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(room); }}>
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          )}
        </div>
      )}

      {/* Select indicator */}
      {isClickable && (
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-hotel-gold rounded-xl transition-colors" />
      )}
    </div>
  );
}
