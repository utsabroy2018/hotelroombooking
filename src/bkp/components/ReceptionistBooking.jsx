import React, { useEffect, useState } from "react";
import Receipt from "./Receipt"; // <-- make sure this file exists

export default function BookingForm({ rooms, addBooking, onSaveGst }) {
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [gstPercent, setGstPercent] = useState(0);
  const [lastReceipt, setLastReceipt] = useState(null);

  const handleBook = async (e) => {
    e.preventDefault();

    if (!selectedRoomId || !checkIn || !checkOut || !guestName) {
      alert("Please fill all required fields");
      return;
    }

    const room = rooms.find((r) => r.id === selectedRoomId);

    const booking = {
      id: Date.now().toString(),
      roomId: selectedRoomId,
      roomName: room?.name || "",
      guestName,
      adults,
      children,
      checkIn,
      checkOut,
      gstPercent,
      printed: false,
      createdAt: new Date().toISOString(),
    };

    await addBooking(booking);
    setLastReceipt(booking);

    alert("Booking saved (offline). You can print the receipt.");
  };

  return (
    <div>
      <h2>Receptionist — New Booking</h2>

      <form onSubmit={handleBook} className="booking-form">
        {/* Room Selection */}
        <label>
          Room:
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
          >
            <option value="">--select--</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} (cap: {r.capacity}) — ₹{r.pricePerDay}/day
              </option>
            ))}
          </select>
        </label>

        {/* Guest Info */}
        <label>
          Guest name:
          <input
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
          />
        </label>

        <label>
          Adults:
          <input
            type="number"
            min={1}
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
          />
        </label>

        <label>
          Children:
          <input
            type="number"
            min={0}
            value={children}
            onChange={(e) => setChildren(e.target.value)}
          />
        </label>

        {/* Time */}
        <label>
          Check-in:
          <input
            type="datetime-local"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
          />
        </label>

        <label>
          Check-out:
          <input
            type="datetime-local"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
          />
        </label>

        {/* GST CONFIG */}
        <div className="gst-config">
          <label>
            GST %:
            <input
              type="number"
              value={gstPercent}
              onChange={(e) => setGstPercent(e.target.value)}
            />
          </label>

          <button type="button" onClick={onSaveGst}>
            Save GST
          </button>
        </div>

        {/* Submit */}
        <button type="submit">Save Booking</button>
      </form>

      {/* Receipt Preview */}
      {lastReceipt && (
        <div className="receipt-preview">
          <h3>Last Booking (Preview)</h3>
          <Receipt booking={lastReceipt} />
        </div>
      )}
    </div>
  );
}
