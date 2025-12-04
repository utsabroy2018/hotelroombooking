import React, { useEffect, useState } from 'react';
import { getAllRooms, addRoom, updateRoom, deleteRoom } from '../services/db';
import RoomForm from './RoomForm';


export default function AdminRooms() {
const [rooms, setRooms] = useState([]);
const [editing, setEditing] = useState(null);


const load = async () => setRooms(await getAllRooms());
useEffect(() => { load(); }, []);


const handleAdd = async (room) => {
await addRoom(room);
load();
};


const handleUpdate = async (id, changes) => {
await updateRoom(id, changes);
setEditing(null);
load();
};


const handleDelete = async (id) => {
if (confirm('Delete room?')) {
await deleteRoom(id);
load();
}
};


return (
<div>
<h2>Admin — Rooms</h2>
<RoomForm onSave={handleAdd} />


<h3>Existing Rooms</h3>
<table className="rooms-table">
<thead>
<tr><th>Name</th><th>Capacity</th><th>Price / day</th><th>Actions</th></tr>
</thead>
<tbody>
{rooms.map(r => (
<tr key={r.id}>
<td>{r.name}</td>
<td>{r.capacity}</td>
<td>{r.pricePerDay}</td>
<td>
<button onClick={() => setEditing(r)}>Edit</button>
<button onClick={() => handleDelete(r.id)}>Delete</button>
</td>
</tr>
))}
</tbody>
</table>


{editing && (
<div className="modal">
<h4>Edit room</h4>
<RoomForm initial={editing} onSave={(data)=>handleUpdate(editing.id, data)} onCancel={()=>setEditing(null)} />
</div>
)}
</div>
);
}