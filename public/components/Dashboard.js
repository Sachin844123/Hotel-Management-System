const { useState, useEffect } = React;

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalRooms: 0,
        occupiedRooms: 0,
        availableRooms: 0,
        totalRevenue: 0,
        todayBookings: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(response.data);
        } catch (err) {
            setError('Failed to fetch dashboard data');
            console.error('Dashboard error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return <div className="message error">{error}</div>;
    }

    const dashboardCards = [
        {
            title: 'Total Rooms',
            value: stats.totalRooms,
            icon: 'fas fa-bed',
            color: '#3498db'
        },
        {
            title: 'Available Rooms',
            value: stats.availableRooms,
            icon: 'fas fa-door-open',
            color: '#27ae60'
        },
        {
            title: 'Occupied Rooms',
            value: stats.occupiedRooms,
            icon: 'fas fa-user-check',
            color: '#e74c3c'
        },
        {
            title: 'Today\'s Bookings',
            value: stats.todayBookings,
            icon: 'fas fa-calendar-day',
            color: '#f39c12'
        },
        {
            title: 'Total Revenue',
            value: `$${stats.totalRevenue.toFixed(2)}`,
            icon: 'fas fa-dollar-sign',
            color: '#9b59b6'
        }
    ];

    return (
        <div>
            <h1 style={{ marginBottom: '2rem', color: '#333' }}>
                <i className="fas fa-tachometer-alt"></i> Dashboard
            </h1>
            
            <div className="dashboard">
                {dashboardCards.map((card, index) => (
                    <div key={index} className="dashboard-card">
                        <i className={card.icon} style={{ color: card.color }}></i>
                        <h3>{card.value}</h3>
                        <p>{card.title}</p>
                    </div>
                ))}
            </div>

            <div className="table-container">
                <div className="table-header">
                    <h2><i className="fas fa-chart-line"></i> Quick Actions</h2>
                </div>
                <div style={{ padding: '2rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid #e1e5e9', borderRadius: '5px' }}>
                            <i className="fas fa-plus-circle" style={{ fontSize: '2rem', color: '#27ae60', marginBottom: '0.5rem' }}></i>
                            <h4>Add New Room</h4>
                            <p>Register a new room in the system</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid #e1e5e9', borderRadius: '5px' }}>
                            <i className="fas fa-user-plus" style={{ fontSize: '2rem', color: '#3498db', marginBottom: '0.5rem' }}></i>
                            <h4>Register Guest</h4>
                            <p>Add a new guest to the system</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid #e1e5e9', borderRadius: '5px' }}>
                            <i className="fas fa-calendar-plus" style={{ fontSize: '2rem', color: '#f39c12', marginBottom: '0.5rem' }}></i>
                            <h4>New Booking</h4>
                            <p>Create a new room booking</p>
                        </div>
                        <div style={{ textAlign: 'center', padding: '1rem', border: '1px solid #e1e5e9', borderRadius: '5px' }}>
                            <i className="fas fa-receipt" style={{ fontSize: '2rem', color: '#9b59b6', marginBottom: '0.5rem' }}></i>
                            <h4>Process Payment</h4>
                            <p>Record a payment transaction</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
