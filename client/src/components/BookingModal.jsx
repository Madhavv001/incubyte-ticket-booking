import { useState } from 'react';

export default function BookingModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  const handleBook = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/events/${event.id}/book`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ tickets })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
        
        <h3 className="text-2xl font-bold text-slate-800 mb-2">{event.name}</h3>
        <p className="text-slate-600 mb-6">{event.venue} • {new Date(event.date).toLocaleDateString()}</p>
        
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Number of Tickets</label>
            <input 
              type="number" 
              min="1" 
              max={event.seats} 
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required 
            />
            <p className="text-xs text-slate-500 mt-1">Available: {event.seats} seats</p>
          </div>
          
          <div className="flex justify-between items-center pt-4 border-t">
            <span className="text-lg font-bold text-slate-800">Total: ₹{event.price * tickets}</span>
            <button 
              type="submit" 
              disabled={loading || tickets > event.seats}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}