# Hotel Management System

A full-stack web application for managing hotel operations including room management, guest registration, booking system, and payment processing.

## Features

- **Authentication**: JWT-based login system with admin/staff roles
- **Room Management**: Add, edit, delete, and view room availability
- **Guest Management**: Register and manage guest information
- **Booking System**: Create bookings, check-in/check-out functionality
- **Payment Processing**: Record and track payments
- **Dashboard**: Overview of hotel statistics and quick actions
- **Responsive Design**: Modern UI that works on all devices

## Technology Stack

### Frontend
- HTML5, CSS3
- React (via CDN)
- Axios for API calls
- Font Awesome icons

### Backend
- Node.js
- Express.js
- MySQL database
- JWT authentication
- bcryptjs for password hashing

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Hotel_Management_System
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   - Create a MySQL database named `hotel_management`
   - Run the SQL script to create tables and sample data:
   ```bash
   mysql -u root -p hotel_management < database.sql
   ```

4. **Environment Configuration**
   - Create a `.env` file in the root directory:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=hotel_management
   JWT_SECRET=your-super-secret-jwt-key
   PORT=3000
   ```

5. **Start the application**
   ```bash
   npm start
   ```

6. **Access the application**
   - Open your browser and go to `http://localhost:3000`

## Default Login Credentials

- **Admin**: username: `admin`, password: `admin123`
- **Staff**: username: `staff`, password: `admin123`

## API Endpoints

### Authentication
- `POST /api/login` - User login

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create new room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Guests
- `GET /api/guests` - Get all guests
- `POST /api/guests` - Create new guest
- `PUT /api/guests/:id` - Update guest
- `DELETE /api/guests/:id` - Delete guest

### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `PUT /api/bookings/:id/checkout` - Process check-out
- `DELETE /api/bookings/:id` - Delete booking

### Payments
- `GET /api/payments` - Get all payments
- `POST /api/payments` - Record payment

### Dashboard
- `GET /api/dashboard` - Get dashboard statistics

## Database Schema

The application uses the following main tables:

- **users**: User authentication and roles
- **rooms**: Room information and availability
- **guests**: Guest registration data
- **bookings**: Reservation and check-in/out records
- **payments**: Payment transactions

## Project Structure

```
Hotel_Management_System/
├── public/
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Dashboard.js
│   │   ├── Rooms.js
│   │   ├── Guests.js
│   │   ├── Bookings.js
│   │   └── Payments.js
│   ├── index.html
│   └── styles.css
├── server.js
├── database.sql
├── package.json
└── README.md
```

## Features Overview

### Dashboard
- Real-time statistics of rooms, bookings, and revenue
- Quick action cards for common tasks
- Visual overview of hotel operations

### Room Management
- Add new rooms with type and pricing
- Update room information
- Track room availability status
- Delete rooms from the system

### Guest Management
- Register new guests with contact information
- Search and filter guest records
- Update guest information
- Manage guest profiles

### Booking System
- Create new bookings linking guests to rooms
- Check-in and check-out functionality
- Track booking status (confirmed, cancelled, completed)
- Automatic room status updates

### Payment Processing
- Record payments for bookings
- Support for multiple payment methods (cash, card, UPI)
- Generate payment records and invoices
- Track total revenue

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Protected API endpoints
- Input validation and sanitization

## Development

To run in development mode with auto-restart:

```bash
npm run dev
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team or create an issue in the repository.
