import React, { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import AdminRooms from './components/AdminRooms';
import ReceptionistBooking from './components/ReceptionistBooking';
import BookingList from './components/BookingList';
import { db, getAllRooms } from './services/db';


export default function App() {
return (
<div className="app">
<header>
<h1>Hotel Booking — Offline PWA</h1>
<nav>
<Link to="/">Receptionist</Link> | <Link to="/admin">Admin</Link> | <Link to="/bookings">Bookings</Link>
</nav>
</header>


<main>
<Routes>
<Route path="/" element={<ReceptionistBooking />} />
<Route path="/admin" element={<AdminRooms />} />
<Route path="/bookings" element={<BookingList />} />
</Routes>
</main>
</div>
);
}