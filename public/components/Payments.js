const { useState, useEffect } = React;

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        booking_id: '',
        amount: '',
        method: 'cash'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [paymentsRes, bookingsRes] = await Promise.all([
                axios.get('/api/payments', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/bookings', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            
            setPayments(paymentsRes.data);
            setBookings(bookingsRes.data);
        } catch (err) {
            setError('Failed to fetch data');
            console.error('Payments error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddPayment = () => {
        setFormData({
            booking_id: '',
            amount: '',
            method: 'cash'
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/payments', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setShowModal(false);
            fetchData();
        } catch (err) {
            setError('Failed to record payment');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const getPaymentMethodIcon = (method) => {
        const icons = {
            cash: 'fas fa-money-bill-wave',
            card: 'fas fa-credit-card',
            upi: 'fas fa-mobile-alt'
        };
        return icons[method] || 'fas fa-money-bill-wave';
    };

    const getPaymentMethodColor = (method) => {
        const colors = {
            cash: '#27ae60',
            card: '#3498db',
            upi: '#9b59b6'
        };
        return colors[method] || '#27ae60';
    };

    const calculateTotalRevenue = () => {
        return payments.reduce((total, payment) => total + parseFloat(payment.amount), 0);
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
                <i className="fas fa-credit-card"></i> Payment Management
            </h1>

            {error && <div className="message error">{error}</div>}

            {/* Revenue Summary */}
            <div className="dashboard" style={{ marginBottom: '2rem' }}>
                <div className="dashboard-card">
                    <i className="fas fa-dollar-sign" style={{ color: '#27ae60' }}></i>
                    <h3>${calculateTotalRevenue().toFixed(2)}</h3>
                    <p>Total Revenue</p>
                </div>
                <div className="dashboard-card">
                    <i className="fas fa-receipt" style={{ color: '#3498db' }}></i>
                    <h3>{payments.length}</h3>
                    <p>Total Payments</p>
                </div>
                <div className="dashboard-card">
                    <i className="fas fa-calendar-day" style={{ color: '#f39c12' }}></i>
                    <h3>
                        {payments.filter(p => 
                            new Date(p.paid_on).toDateString() === new Date().toDateString()
                        ).length}
                    </h3>
                    <p>Today's Payments</p>
                </div>
            </div>

            <div className="table-container">
                <div className="table-header">
                    <h2>Payment Records</h2>
                    <button className="add-btn" onClick={handleAddPayment}>
                        <i className="fas fa-plus"></i>
                        Record Payment
                    </button>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Payment ID</th>
                            <th>Guest</th>
                            <th>Room</th>
                            <th>Amount</th>
                            <th>Method</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map(payment => (
                            <tr key={payment.id}>
                                <td>#{payment.id}</td>
                                <td>
                                    <div>
                                        <strong>{payment.guest_name}</strong>
                                        <br />
                                        <small>Booking #{payment.booking_id}</small>
                                    </div>
                                </td>
                                <td>
                                    <div>
                                        <strong>{payment.room_no}</strong>
                                    </div>
                                </td>
                                <td>
                                    <strong style={{ color: '#27ae60' }}>
                                        ${parseFloat(payment.amount).toFixed(2)}
                                    </strong>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <i 
                                            className={getPaymentMethodIcon(payment.method)}
                                            style={{ color: getPaymentMethodColor(payment.method) }}
                                        ></i>
                                        <span style={{ textTransform: 'capitalize' }}>
                                            {payment.method}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    {new Date(payment.paid_on).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                {payments.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                        No payments recorded yet.
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal show">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Record Payment</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="booking_id">Booking</label>
                                <select
                                    id="booking_id"
                                    name="booking_id"
                                    value={formData.booking_id}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Booking</option>
                                    {bookings.filter(booking => booking.status === 'confirmed').map(booking => (
                                        <option key={booking.id} value={booking.id}>
                                            #{booking.id} - {booking.guest_name} (Room {booking.room_no})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="amount">Amount</label>
                                <input
                                    type="number"
                                    id="amount"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="method">Payment Method</label>
                                <select
                                    id="method"
                                    name="method"
                                    value={formData.method}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Credit/Debit Card</option>
                                    <option value="upi">UPI</option>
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
                                    Record Payment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
