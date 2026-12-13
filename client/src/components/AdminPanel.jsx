import { useState } from 'react';

export default function AdminPanel({ onEventCreated, token }) {
  const [formData, setFormData] = useState({
    name: '',
    venue: '',
    category: 'concert',
    date: '',
    price: '',
    seats: '',
    eventCode: ''
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      
      setMessage('✅ Event created successfully!');
      setFormData({ name: '', venue: '', category: 'concert', date: '', price: '', seats: '', eventCode: '' });
      onEventCreated();
    } catch (err) {
      setMessage('❌ ' + err.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">Add New Event</h2>
      {message && <p className="mb-4 text-sm">{message}</p>}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <input name="name" placeholder="Event Name" value={formData.name} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <input name="venue" placeholder="Venue" value={formData.venue} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <select name="category" value={formData.category} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg">
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <input name="date" type="datetime-local" value={formData.date} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <input name="price" type="number" placeholder="Price" value={formData.price} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <input name="seats" type="number" placeholder="Seats" value={formData.seats} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <input name="eventCode" placeholder="Event Code" value={formData.eventCode} onChange={handleChange} className="px-4 py-3 border border-slate-300 rounded-lg" required />
        <button type="submit" className="col-span-2 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700">Create Event</button>
      </form>
    </div>
  );
}