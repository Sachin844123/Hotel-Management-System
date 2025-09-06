const { useState, useEffect } = React;

const Guests = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingGuest, setEditingGuest] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        contact: '',
        id_proof: ''
    });

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/guests', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGuests(response.data);
        } catch (err) {
            setError('Failed to fetch guests');
            console.error('Guests error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddGuest = () => {
        setEditingGuest(null);
        setFormData({
            name: '',
            contact: '',
            id_proof: ''
        });
        setShowModal(true);
    };

    const handleEditGuest = (guest) => {
        setEditingGuest(guest);
        setFormData({
            name: guest.name,
            contact: guest.contact,
            id_proof: guest.id_proof
        });
        setShowModal(true);
    };

    const handleDeleteGuest = async (id) => {
        if (!confirm('Are you sure you want to delete this guest?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/guests/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchGuests();
        } catch (err) {
            setError('Failed to delete guest');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            
            if (editingGuest) {
                await axios.put(`/api/guests/${editingGuest.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/guests', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            
            setShowModal(false);
            fetchGuests();
        } catch (err) {
            setError('Failed to save guest');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const filteredGuests = guests.filter(guest =>
        guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.contact.includes(searchTerm) ||
        guest.id_proof.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                <i className="fas fa-users"></i> Guest Management
            </h1>

            {error && <div className="message error">{error}</div>}

            <div className="table-container">
                <div className="table-header">
                    <h2>Guests</h2>
                    <button className="add-btn" onClick={handleAddGuest}>
                        <i className="fas fa-plus"></i>
                        Add Guest
                    </button>
                </div>
                
                <div style={{ padding: '1rem' }}>
                    <div className="form-group">
                        <input
                            type="text"
                            placeholder="Search guests by name, contact, or ID proof..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', border: '2px solid #e1e5e9', borderRadius: '5px' }}
                        />
                    </div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Contact</th>
                            <th>ID Proof</th>
                            <th>Registered</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredGuests.map(guest => (
                            <tr key={guest.id}>
                                <td>{guest.name}</td>
                                <td>{guest.contact}</td>
                                <td>{guest.id_proof}</td>
                                <td>{new Date(guest.created_at).toLocaleDateString()}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button 
                                            className="btn btn-edit"
                                            onClick={() => handleEditGuest(guest)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Edit
                                        </button>
                                        <button 
                                            className="btn btn-delete"
                                            onClick={() => handleDeleteGuest(guest.id)}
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
                
                {filteredGuests.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                        {searchTerm ? 'No guests found matching your search.' : 'No guests registered yet.'}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal show">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{editingGuest ? 'Edit Guest' : 'Add New Guest'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="name">Full Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="contact">Contact Number</label>
                                <input
                                    type="tel"
                                    id="contact"
                                    name="contact"
                                    value={formData.contact}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="id_proof">ID Proof Number</label>
                                <input
                                    type="text"
                                    id="id_proof"
                                    name="id_proof"
                                    value={formData.id_proof}
                                    onChange={handleChange}
                                    placeholder="e.g., DL123456, PP987654"
                                />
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
                                    {editingGuest ? 'Update' : 'Add'} Guest
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
