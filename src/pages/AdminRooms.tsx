import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { RoomCard } from '@/components/rooms/RoomCard';
import { RoomForm } from '@/components/rooms/RoomForm';
import { Button } from '@/components/ui/button';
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
import { Room } from '@/types/hotel';
import { getRooms, addRoom, updateRoom, deleteRoom } from '@/lib/storage';
import { toast } from 'sonner';
import { Plus, DoorOpen } from 'lucide-react';

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);

  useEffect(() => {
    setRooms(getRooms());
  }, []);

  const handleAddRoom = (data: { roomNumber: string; roomName: string; capacity: { adults: number; children: number }; pricePerDay: number }) => {
    addRoom(data);
    setRooms(getRooms());
    toast.success('Room added successfully!');
  };

  const handleEditRoom = (data: { roomNumber: string; roomName: string; capacity: { adults: number; children: number }; pricePerDay: number }) => {
    if (!editingRoom) return;
    updateRoom(editingRoom.id, data);
    setRooms(getRooms());
    setEditingRoom(null);
    toast.success('Room updated successfully!');
  };

  const handleDeleteRoom = () => {
    if (!deletingRoom) return;
    
    if (deletingRoom.status === 'occupied') {
      toast.error('Cannot delete an occupied room');
      setDeletingRoom(null);
      return;
    }
    
    deleteRoom(deletingRoom.id);
    setRooms(getRooms());
    setDeletingRoom(null);
    toast.success('Room deleted successfully!');
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Manage Rooms</h1>
            <p className="text-muted-foreground mt-1">Add, edit, and manage your hotel rooms</p>
          </div>
          <Button variant="gold" onClick={() => setShowForm(true)}>
            <Plus className="h-5 w-5 mr-2" />
            Add Room
          </Button>
        </div>

        {/* Rooms Grid */}
        {rooms.length === 0 ? (
          <div className="text-center py-16 rounded-xl bg-card shadow-hotel-md">
            <DoorOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-xl font-serif font-semibold mb-2">No Rooms Yet</h2>
            <p className="text-muted-foreground mb-6">
              Start by adding your first room to the system.
            </p>
            <Button variant="gold" onClick={() => setShowForm(true)}>
              <Plus className="h-5 w-5 mr-2" />
              Add Your First Room
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map(room => (
              <RoomCard
                key={room.id}
                room={room}
                onEdit={(room) => setEditingRoom(room)}
                onDelete={(room) => setDeletingRoom(room)}
              />
            ))}
          </div>
        )}

        {/* Add Room Form */}
        <RoomForm
          open={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleAddRoom}
        />

        {/* Edit Room Form */}
        <RoomForm
          open={!!editingRoom}
          onClose={() => setEditingRoom(null)}
          onSubmit={handleEditRoom}
          initialData={editingRoom || undefined}
        />

        {/* Delete Confirmation */}
        <AlertDialog open={!!deletingRoom} onOpenChange={() => setDeletingRoom(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Room?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete Room {deletingRoom?.roomNumber} ({deletingRoom?.roomName})?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={handleDeleteRoom}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
