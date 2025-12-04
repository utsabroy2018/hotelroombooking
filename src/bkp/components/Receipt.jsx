import React, { useRef } from 'react';
import { format } from 'date-fns';


export default function Receipt({ booking }){
if(!booking) return null;
const ci = new Date(booking.checkIn);
const co = new Date(booking.checkOut);


return (
<div className="receipt" id={`receipt-${booking.createdAt}`}>
<h4>Hotel Receipt</h4>
<div>Guest: {booking.guestName}</div>
<div>Room: {booking.roomName}</div>
<div>Check-in: {format(ci, 'yyyy-MM-dd HH:mm')}</div>
<div>Check-out: {format(co, 'yyyy-MM-dd HH:mm')}</div>
<div>Adults: {booking.guests.adults} — Children: {booking.guests.children}</div>
<hr />
<div>Subtotal: ₹{booking.subTotal.toFixed(2)}</div>
<div>GST ({booking.gstPercent}%): ₹{booking.gstAmount.toFixed(2)}</div>
<div><strong>Total: ₹{booking.totalAmount.toFixed(2)}</strong></div>
<hr />
<div>Printed on: {format(new Date(booking.createdAt), 'yyyy-MM-dd HH:mm')}</div>
</div>
);
}