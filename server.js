const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'lucifer@1234',
  database: process.env.DB_NAME || 'hotel_management'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to MySQL database');
  }
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const [users] = await db.promise().query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Rooms endpoints
app.get('/api/rooms', authenticateToken, async (req, res) => {
  try {
    const [rooms] = await db.promise().query('SELECT * FROM rooms ORDER BY room_no');
    res.json(rooms);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/rooms', authenticateToken, async (req, res) => {
  try {
    const { room_no, room_type, price, status } = req.body;
    
    const [result] = await db.promise().query(
      'INSERT INTO rooms (room_no, room_type, price, status) VALUES (?, ?, ?, ?)',
      [room_no, room_type, price, status || 'available']
    );

    res.json({ id: result.insertId, message: 'Room created successfully' });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/rooms/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { room_no, room_type, price, status } = req.body;
    
    await db.promise().query(
      'UPDATE rooms SET room_no = ?, room_type = ?, price = ?, status = ? WHERE id = ?',
      [room_no, room_type, price, status, id]
    );

    res.json({ message: 'Room updated successfully' });
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/rooms/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.promise().query('DELETE FROM rooms WHERE id = ?', [id]);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Guests endpoints
app.get('/api/guests', authenticateToken, async (req, res) => {
  try {
    const [guests] = await db.promise().query('SELECT * FROM guests ORDER BY name');
    res.json(guests);
  } catch (error) {
    console.error('Error fetching guests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/guests', authenticateToken, async (req, res) => {
  try {
    const { name, contact, id_proof } = req.body;
    
    const [result] = await db.promise().query(
      'INSERT INTO guests (name, contact, id_proof) VALUES (?, ?, ?)',
      [name, contact, id_proof]
    );

    res.json({ id: result.insertId, message: 'Guest created successfully' });
  } catch (error) {
    console.error('Error creating guest:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/guests/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, contact, id_proof } = req.body;
    
    await db.promise().query(
      'UPDATE guests SET name = ?, contact = ?, id_proof = ? WHERE id = ?',
      [name, contact, id_proof, id]
    );

    res.json({ message: 'Guest updated successfully' });
  } catch (error) {
    console.error('Error updating guest:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.delete('/api/guests/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.promise().query('DELETE FROM guests WHERE id = ?', [id]);
    res.json({ message: 'Guest deleted successfully' });
  } catch (error) {
    console.error('Error deleting guest:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bookings endpoints
app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const [bookings] = await db.promise().query(`
      SELECT b.*, g.name as guest_name, g.contact, r.room_no, r.room_type, r.price
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY b.check_in DESC
    `);
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { guest_id, room_id, check_in, check_out, status } = req.body;
    
    const [result] = await db.promise().query(
      'INSERT INTO bookings (guest_id, room_id, check_in, check_out, status) VALUES (?, ?, ?, ?, ?)',
      [guest_id, room_id, check_in, check_out, status || 'confirmed']
    );

    // Update room status to occupied
    await db.promise().query(
      'UPDATE rooms SET status = ? WHERE id = ?',
      ['occupied', room_id]
    );

    res.json({ id: result.insertId, message: 'Booking created successfully' });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/bookings/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { guest_id, room_id, check_in, check_out, status } = req.body;
    
    await db.promise().query(
      'UPDATE bookings SET guest_id = ?, room_id = ?, check_in = ?, check_out = ?, status = ? WHERE id = ?',
      [guest_id, room_id, check_in, check_out, status, id]
    );

    res.json({ message: 'Booking updated successfully' });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/bookings/:id/checkout', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get booking details
    const [bookings] = await db.promise().query(
      'SELECT room_id FROM bookings WHERE id = ?',
      [id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update booking status to completed
    await db.promise().query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      ['completed', id]
    );

    // Update room status to available
    await db.promise().query(
      'UPDATE rooms SET status = ? WHERE id = ?',
      ['available', bookings[0].room_id]
    );

    res.json({ message: 'Check-out completed successfully' });
  } catch (error) {
    console.error('Error processing check-out:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Payments endpoints
app.get('/api/payments', authenticateToken, async (req, res) => {
  try {
    const [payments] = await db.promise().query(`
      SELECT p.*, b.guest_id, g.name as guest_name, r.room_no
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY p.paid_on DESC
    `);
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/payments', authenticateToken, async (req, res) => {
  try {
    const { booking_id, amount, method } = req.body;
    
    const [result] = await db.promise().query(
      'INSERT INTO payments (booking_id, amount, method) VALUES (?, ?, ?)',
      [booking_id, amount, method]
    );

    res.json({ id: result.insertId, message: 'Payment recorded successfully' });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard stats endpoint
app.get('/api/dashboard', authenticateToken, async (req, res) => {
  try {
    const [totalRooms] = await db.promise().query('SELECT COUNT(*) as count FROM rooms');
    const [occupiedRooms] = await db.promise().query('SELECT COUNT(*) as count FROM rooms WHERE status = "occupied"');
    const [totalRevenue] = await db.promise().query('SELECT SUM(amount) as total FROM payments');
    const [todayBookings] = await db.promise().query(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE DATE(check_in) = CURDATE()
    `);

    res.json({
      totalRooms: totalRooms[0].count,
      occupiedRooms: occupiedRooms[0].count,
      availableRooms: totalRooms[0].count - occupiedRooms[0].count,
      totalRevenue: totalRevenue[0].total || 0,
      todayBookings: todayBookings[0].count
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
