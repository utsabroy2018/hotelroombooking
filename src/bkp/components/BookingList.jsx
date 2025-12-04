import React, { useEffect, useState } from 'react';
import { getBookings } from '../services/db';
import Receipt from './Receipt';


export default function BookingList(){
const [bookings, setBookings] = useState([]);
useEffect(()=>{ (async ()=>{ setBookings(await getBookings()); })(); },[]);


return (
<div>
<h2>All Bookings</h2>
{bookings.length === 0 && <div>No bookings yet</div>}
{bookings.map(b => (
<div key={b.id} className="booking-row">
<div><strong>{b.roomName}</strong> — {b.guestName} — ₹{b.totalAmount.toFixed(2)} — {new Date(b.createdAt).toLocaleString()}</div>
<Receipt booking={b} />
</div>
))}
</div>
);
}