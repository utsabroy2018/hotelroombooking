
// src/services/db.js
import Dexie from 'dexie';


export const db = new Dexie('HotelBookingDB');


db.version(1).stores({
rooms: '++id, name, capacity, pricePerDay',
bookings: '++id, roomId, roomName, checkIn, checkOut, createdAt',
meta: '&key'
});


// helper functions
export const addRoom = async (room) => {
return db.rooms.add(room);
};


export const updateRoom = async (id, changes) => db.rooms.update(id, changes);
export const deleteRoom = async (id) => db.rooms.delete(id);
export const getAllRooms = async () => db.rooms.toArray();


export const addBooking = async (booking) => db.bookings.add(booking);
export const getBookings = async () => db.bookings.orderBy('createdAt').reverse().toArray();
export const getBookingsByRoom = async (roomId) => db.bookings.where({ roomId }).toArray();


export const setMeta = async (key, value) => db.meta.put({ key, value });
export const getMeta = async (key) => {
const rec = await db.meta.get(key);
return rec ? rec.value : null;
};
