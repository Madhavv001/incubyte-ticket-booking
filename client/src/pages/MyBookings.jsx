import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return navigate('/login');
    
    const fetchBookings = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/bookings/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setBookings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookings();
  }, [token, navigate]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      // Backend ka exact URL
      const res = await fetch(`http://localhost:3000/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        }
      });
      
      // HTML error se bachne ke liye safe parsing
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('Server error. Please check if backend is running on port 3000.');
      }

      if (!res.ok) throw new Error(data.error || 'Failed to cancel booking');
      
      // UI update karna
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ));
      alert('Booking cancelled successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-slate-800">My Bookings</h1>
        
        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <p className="text-slate-500 text-lg">No bookings yet.</p>
            <button onClick={() => navigate('/dashboard')} className="mt-4 text-blue-600 hover:underline">Browse Events</button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(booking => (
              <div key={booking.id} className={`bg-white p-6 rounded-xl shadow-md border-l-4 ${booking.status === 'cancelled' ? 'border-red-500' : 'border-green-500'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{booking.Event?.name || 'Event'}</h3>
                    <p className="text-slate-600 mt-1">📍 {booking.Event?.venue} • 📅 {new Date(booking.Event?.date).toLocaleDateString()}</p>
                    <p className="text-slate-600 mt-1">🎟️ {booking.tickets} Ticket(s) • 💰 ₹{booking.totalPrice}</p>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {booking.status.toUpperCase()}
                    </span>
                  </div>
                  
                  {booking.status === 'confirmed' && new Date(booking.Event?.date) > new Date() && (
                    <button 
                      onClick={() => handleCancel(booking.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}