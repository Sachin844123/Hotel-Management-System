const { useState, useEffect } = React;

const App = () => {
    const [currentPage, setCurrentPage] = useState('login');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    // Check if user is logged in on app start
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
            setCurrentPage('dashboard');
        }
    }, []);

    const handleLogin = (userData, token) => {
        setUser(userData);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setCurrentPage('dashboard');
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentPage('login');
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'login':
                return <LoginForm onLogin={handleLogin} />;
            case 'dashboard':
                return <Dashboard />;
            case 'rooms':
                return <Rooms />;
            case 'guests':
                return <Guests />;
            case 'bookings':
                return <Bookings />;
            case 'payments':
                return <Payments />;
            default:
                return <Dashboard />;
        }
    };

    if (currentPage === 'login') {
        return (
            <div className="login-container">
                <div className="login-form">
                    <h2><i className="fas fa-hotel"></i> Hotel Management System</h2>
                    {renderPage()}
                </div>
            </div>
        );
    }

    return (
        <div>
            <Navbar 
                currentPage={currentPage} 
                onPageChange={setCurrentPage} 
                user={user} 
                onLogout={handleLogout} 
            />
            <div className="main-content">
                {renderPage()}
            </div>
        </div>
    );
};

// Login Form Component
const LoginForm = ({ onLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/api/login', formData);
            onLogin(response.data.user, response.data.token);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            {error && <div className="message error">{error}</div>}
            
            <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />
            </div>
            
            <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
            </button>
            
            <div style={{ marginTop: '1rem', textAlign: 'center', color: '#666' }}>
                <p><strong>Demo Credentials:</strong></p>
                <p>Admin: admin / admin123</p>
                <p>Staff: staff / admin123</p>
            </div>
        </form>
    );
};

// Render the App
ReactDOM.render(<App />, document.getElementById('root'));
