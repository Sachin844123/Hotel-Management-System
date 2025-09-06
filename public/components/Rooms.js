const { useState, useEffect } = React;

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [formData, setFormData] = useState({
        room_no: '',
        room_type: '',
        price: '',
        status: 'available'
    });

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/rooms', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRooms(response.data);
        } catch (err) {
            setError('Failed to fetch rooms');
            console.error('Rooms error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRoom = () => {
        setEditingRoom(null);
        setFormData({
            room_no: '',
            room_type: '',
            price: '',
            status: 'available'
        });
        setShowModal(true);
    };

    const handleEditRoom = (room) => {
        setEditingRoom(room);
        setFormData({
            room_no: room.room_no,
            room_type: room.room_type,
            price: room.price,
            status: room.status
        });
        setShowModal(true);
    };

    const handleDeleteRoom = async (id) => {
        if (!confirm('Are you sure you want to delete this room?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/rooms/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchRooms();
        } catch (err) {
            setError('Failed to delete room');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            
            if (editingRoom) {
                await axios.put(`/api/rooms/${editingRoom.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/rooms', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            
            setShowModal(false);
            fetchRooms();
        } catch (err) {
            setError('Failed to save room');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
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
                <i className="fas fa-bed"></i> Room Management
            </h1>

            {error && <div className="message error">{error}</div>}

            <div className="table-container">
                <div className="table-header">
                    <h2>Rooms</h2>
                    <button className="add-btn" onClick={handleAddRoom}>
                        <i className="fas fa-plus"></i>
                        Add Room
                    </button>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Room No</th>
                            <th>Type</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map(room => (
                            <tr key={room.id}>
                                <td>{room.room_no}</td>
                                <td>{room.room_type}</td>
                                <td>${room.price}</td>
                                <td>
                                    <span className={`status-badge status-${room.status}`}>
                                        {room.status}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button 
                                            className="btn btn-edit"
                                            onClick={() => handleEditRoom(room)}
                                        >
                                            <i className="fas fa-edit"></i>
                                            Edit
                                        </button>
                                        <button 
                                            className="btn btn-delete"
                                            onClick={() => handleDeleteRoom(room.id)}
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
                            <h3>{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="room_no">Room Number</label>
                                <input
                                    type="text"
                                    id="room_no"
                                    name="room_no"
                                    value={formData.room_no}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="room_type">Room Type</label>
                                <select
                                    id="room_type"
                                    name="room_type"
                                    value={formData.room_type}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Type</option>
                                    <option value="Standard">Standard</option>
                                    <option value="Deluxe">Deluxe</option>
                                    <option value="Suite">Suite</option>
                                    <option value="Presidential">Presidential</option>
                                </select>
                            </div>
                            
                            <div className="form-group">
                                <label htmlFor="price">Price per Night</label>
                                <input
                                    type="number"
                                    id="price"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    required
                                />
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
                                    <option value="available">Available</option>
                                    <option value="occupied">Occupied</option>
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
                                    {editingRoom ? 'Update' : 'Add'} Room
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
