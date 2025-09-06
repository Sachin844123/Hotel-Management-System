const { useState, useEffect } = React;

const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingBooking, setEditingBooking] = useState(null);
    const [formData, setFormData] = useState({
        guest_id: '',
        room_id: '',
        check_in: '',
        check_out: '',
        status: 'confirmed'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [bookingsRes, roomsRes, guestsRes] = await Promise.all([
                axios.get('/api/bookings', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/rooms', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/guests', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            
            setBookings(bookingsRes.data);
            setRooms(roomsRes.data);
            setGuests(guestsRes.data);
        } catch (err) {
            setError('Failed to fetch data');
            console.error('Bookings error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddBooking = () => {
        setEditingBooking(null);
        setFormData({
            guest_id: '',
            room_id: '',
            check_in: '',
            check_out: '',
            status: 'confirmed'
        });
        setShowModal(true);
    };

    const handleEditBooking = (booking) => {
        setEditingBooking(booking);
        setFormData({
            guest_id: booking.guest_id,
            room_id: booking.room_id,
            check_in: booking.check_in,
            check_out: booking.check_out,
            status: booking.status
        });
        setShowModal(true);
    };

    const handleCheckout = async (bookingId) => {
        if (!confirm('Are you sure you want to check out this guest?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/bookings/${bookingId}/checkout`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            setError('Failed to process check-out');
        }
    };

    const handleDeleteBooking = async (id) => {
        if (!confirm('Are you sure you want to delete this booking?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/bookings/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            setError('Failed to delete booking');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            
            if (editingBooking) {
                await axios.put(`/api/bookings/${editingBooking.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/bookings', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            
            setShowModal(false);
            fetchData();
        } catch (err) {
            setError('Failed to save booking');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const getStatusBadge = (status) => {
        const statusClasses = {
            confirmed: 'status-confirmed',
            cancelled: 'status-cancelled',
            completed: 'status-completed'
        };
        return `status-badge ${statusClasses[status] || 'status-confirmed'}`;
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            <h1 style={{ marginBottom: '2rem', color: '#333' }}>
                <i className="fas fa-calendar-check"></i> Booking Management
            </h1>

            {error && <div className="message error">{error}</div>}

            <div className="table-container">
                <div className="table-header">
                    <h2>Bookings</h2>
                    <button className="add-btn" onClick={handleAddBooking}>
                        <i className="fas fa-plus"></i>
                        New Booking
                    </button>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Guest</th>
                            <th>Room</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id}>
                                <td>
                                    <div>
                                        <strong>{booking.guest_name}</strong>
                                        <br />
                                        <small>{booking.contact}</small>
                                    </div>
                                </td>
                                <td>
                                    <div>
                                        <strong>{booking.room_no}</strong>
                                        <br />
                                        <small>{booking.room_type} - ${booking.price}</small>
                                    </div>
                                </td>
                                <td>{new Date(booking.check_in).toLocaleDateString()}</td>
                                <td>{new Date(booking.check_out).toLocaleDateString()}</td>
                                <td>
                                    <span className={getStatusBadge(booking.status)}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button 
                                            className="btn btn-edit"
                                            onClick={() => handleEditBooking(booking)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Edit
                                        </button>
                                        {booking.status === 'confirmed' && (
                                            <button 
                                                className="btn btn-checkout"
                                                onClick={() => handleCheckout(booking.id)}
                                            >
                                                <i className="fas fa-sign-out-alt"></i>
                                                Check-out
                                            </button>
                                        )}
                                        <button 
                                            className="btn btn-delete"
                                            onClick={() => handleDeleteBooking(booking.id)}
                                        >
                                            <i className="fas fa-trash"></i>
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal show">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{editingBooking ? 'Edit Booking' : 'New Booking'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="guest_id">Guest</label>
                                <select
                                    id="guest_id"
                                    name="guest_id"
                                    value={formData.guest_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Guest</option>
                                    {guests.map(guest => (
                                        <option key={guest.id} value={guest.id}>
                                            {guest.name} ({guest.contact})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="room_id">Room</label>
                                <select
                                    id="room_id"
                                    name="room_id"
                                    value={formData.room_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Room</option>
                                    {rooms.filter(room => room.status === 'available').map(room => (
                                        <option key={room.id} value={room.id}>
                                            {room.room_no} - {room.room_type} (${room.price})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="check_in">Check-in Date</label>
                                    <input
                                        type="date"
                                        id="check_in"
                                        name="check_in"
                                        value={formData.check_in}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                
                                <div className="form-group">
                                    <label htmlFor="check_out">Check-out Date</label>
                                    <input
                                        type="date"
                                        id="check_out"
                                        name="check_out"
                                        value={formData.check_out}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="confirmed">Confirmed</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                            
                            <div className="modal-footer">
                                <button 
                                    type="button" 
                                    className="btn btn-cancel"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-save">
                                    {editingBooking ? 'Update' : 'Create'} Booking
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
