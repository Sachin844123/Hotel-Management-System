const Navbar = ({ currentPage, onPageChange, user, onLogout }) => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
        { id: 'rooms', label: 'Rooms', icon: 'fas fa-bed' },
        { id: 'guests', label: 'Guests', icon: 'fas fa-users' },
        { id: 'bookings', label: 'Bookings', icon: 'fas fa-calendar-check' },
        { id: 'payments', label: 'Payments', icon: 'fas fa-credit-card' }
    ];

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <div className="logo">
                    <i className="fas fa-hotel"></i>
                    Hotel Management
                </div>
                
                <ul className="nav-links">
                    {navItems.map(item => (
                        <li key={item.id}>
                            <a
                                href="#"
                                className={currentPage === item.id ? 'active' : ''}
                                onClick={(e) => {
                                    e.preventDefault();
                                    onPageChange(item.id);
                                }}
                            >
                                <i className={item.icon}></i>
                                {item.label}
                            </a>
                        </li>
                    ))}
                </ul>
                
                <div className="user-info">
                    <span>
                        <i className="fas fa-user"></i>
                        {user?.username} ({user?.role})
                    </span>
                    <button className="logout-btn" onClick={onLogout}>
                        <i className="fas fa-sign-out-alt"></i>
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};
