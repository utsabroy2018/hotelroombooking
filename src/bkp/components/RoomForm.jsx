import React, { useState } from 'react';


export default function RoomForm({ onSave, initial = {}, onCancel }){
const [name, setName] = useState(initial.name || '');
const [capacity, setCapacity] = useState(initial.capacity || 1);
const [pricePerDay, setPricePerDay] = useState(initial.pricePerDay || 0);


const submit = e => {
e.preventDefault();
if(!name) return alert('Enter name');
onSave({ name, capacity: +capacity, pricePerDay: +pricePerDay });
setName(''); setCapacity(1); setPricePerDay(0);
};


return (
<form onSubmit={submit} className="room-form">
<label>Room name <input value={name} onChange={e=>setName(e.target.value)} /></label>
<label>Capacity <input type="number" value={capacity} onChange={e=>setCapacity(e.target.value)} min={1} /></label>
<label>Price per day <input type="number" value={pricePerDay} onChange={e=>setPricePerDay(e.target.value)} min={0} step="0.01" /></label>
<div>
<button type="submit">Save</button>
{onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
</div>
</form>
);
}