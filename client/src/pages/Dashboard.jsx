import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingModal from '../components/BookingModal';
import AdminPanel from '../components/AdminPanel';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    if (!token) return navigate('/login');
    
    const fetchEvents = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/events', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setEvents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvents();
  }, [token, navigate]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/events/search?name=${search}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshEvents = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/events', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center gap-4">
          <h1 className="text-3xl font-bold text-slate-800">Upcoming Events</h1>
          <div className="flex gap-3">
            {isAdmin && (
              <button 
                onClick={() => setShowAdmin(!showAdmin)} 
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                {showAdmin ? 'Hide Admin' : 'Admin Panel'}
              </button>
            )}
            <button 
              onClick={() => navigate('/my-bookings')} 
              className="bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition"
            >
              My Bookings
            </button>
            <button 
              onClick={handleLogout} 
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {isAdmin && showAdmin && (
          <AdminPanel onEventCreated={refreshEvents} token={token} />
        )}

        <form onSubmit={handleSearch} className="flex gap-4">
          <input 
            type="text" 
            placeholder="Search events..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">Search</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <div key={event.id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition">
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-3 capitalize">{event.category}</span>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{event.name}</h3>
              <p className="text-slate-600 mb-1">📍 {event.venue}</p>
              <p className="text-slate-600 mb-4">📅 {new Date(event.date).toLocaleDateString()}</p>
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <span className="text-2xl font-bold text-blue-600">₹{event.price}</span>
                <button 
                  onClick={() => setSelectedEvent(event)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed" 
                  disabled={event.seats === 0 || new Date(event.date) < new Date()}
                >
                  {event.seats === 0 ? 'Sold Out' : new Date(event.date) < new Date() ? 'Ended' : 'Book Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {events.length === 0 && !loading && (
          <p className="text-center text-slate-500 text-lg">No events found.</p>
        )}
      </div>

      {selectedEvent && (
        <BookingModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
          onSuccess={refreshEvents}
        />
      )}
    </div>
  );
}