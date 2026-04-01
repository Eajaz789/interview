# Finance Dashboard Web Application

A comprehensive Full-Stack Finance Dashboard system with role-based access control, built with Node.js, Express, MongoDB, and modern frontend technologies.

## 🎯 Features

### 🔐 Authentication & Authorization
- User Registration & Login with JWT authentication
- Role-based access control (Admin, Analyst, Viewer)
- Password hashing with bcrypt
- Session management with localStorage

### 👤 User Roles
- **Admin**: Full control over users and records
- **Analyst**: View records and access analytics
- **Viewer**: View only their own records

### 💰 Financial Records Management
- Add, edit, delete financial records
- Income and expense tracking
- Multiple categories for better organization
- Date-based filtering and sorting
- Search functionality

### 📊 Analytics Dashboard
- Real-time financial overview
- Monthly trends visualization with Chart.js
- Category breakdown charts
- Summary cards for income, expenses, and balance
- Recent records table

### 🎨 Modern UI/UX
- Responsive Bootstrap 5 design
- Sidebar navigation
- Loading states and animations
- Form validation
- Alert notifications

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **HTML5** - Structure
- **Bootstrap 5** - CSS framework
- **Vanilla JavaScript** - Interactivity
- **Chart.js** - Data visualization
- **Font Awesome** - Icons

## 📁 Project Structure

```
finance-dashboard/
├── models/                 # Database models
│   ├── User.js            # User schema
│   └── Record.js          # Financial record schema
├── controllers/            # Route controllers
│   ├── authController.js  # Authentication logic
│   ├── userController.js  # User management
│   └── recordController.js # Record management
├── routes/                 # API routes
│   ├── auth.js            # Auth routes
│   ├── users.js           # User routes
│   └── records.js         # Record routes
├── middleware/             # Custom middleware
│   └── auth.js            # Authentication middleware
├── config/                 # Configuration files
│   └── database.js        # Database connection
├── public/                 # Frontend assets
│   ├── css/
│   │   └── style.css      # Custom styles
│   ├── js/
│   │   ├── utils.js       # Utility functions
│   │   ├── auth.js        # Authentication logic
│   │   ├── dashboard.js   # Dashboard functionality
│   │   ├── records.js     # Records management
│   │   └── users.js       # User management
│   ├── index.html         # Login page
│   ├── register.html      # Registration page
│   ├── dashboard.html     # Dashboard
│   ├── records.html       # Records management
│   └── users.html         # User management (admin only)
├── scripts/               # Utility scripts
│   └── seed.js           # Sample data seeding
├── .env.example           # Environment variables template
├── package.json           # Dependencies and scripts
├── server.js              # Main server file
└── README.md              # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or connection string)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd finance-dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Copy the environment template
cp .env.example .env

# Edit .env with your configuration
MONGODB_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows (if installed as service)
net start MongoDB

# On macOS (using Homebrew)
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

### 5. Seed Sample Data (Optional)
```bash
npm run seed
```

### 6. Start the Application
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

### 7. Access the Application
Open your browser and navigate to:
- **Application**: http://localhost:5000
- **API Base URL**: http://localhost:5000/api

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "viewer"
}
```

#### POST /api/auth/login
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Get current user profile (requires authentication)

### Records Endpoints

#### GET /api/records
Get all records with pagination and filtering
```
GET /api/records?page=1&limit=10&type=income&category=Salary&sortBy=date:desc
```

#### POST /api/records
Create new record (requires authentication)
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "description": "Monthly salary"
}
```

#### PUT /api/records/:id
Update record (requires appropriate permissions)

#### DELETE /api/records/:id
Delete record (requires appropriate permissions)

#### GET /api/records/stats
Get dashboard statistics and analytics

### Users Endpoints (Admin Only)

#### GET /api/users
Get all users with pagination

#### PUT /api/users/:id
Update user details

#### DELETE /api/users/:id
Delete user (soft delete)

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS configuration
- Rate limiting
- Helmet.js for security headers

## 🎨 UI Features

- Responsive design for all devices
- Modern Bootstrap 5 components
- Interactive charts with Chart.js
- Real-time form validation
- Loading states and animations
- Toast notifications
- Sidebar navigation
- Role-based UI elements

## 📊 Dashboard Analytics

- Total income and expenses
- Net balance calculation
- Monthly trend analysis
- Category-wise breakdown
- Recent transactions
- Interactive charts

## 🔧 Development

### Running Tests
```bash
# Add test scripts to package.json
npm test
```

### Linting
```bash
# Add linting configuration
npm run lint
```

### Environment Variables
Key environment variables:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `FRONTEND_URL`: Frontend URL for CORS

## 🚀 Deployment

### Production Build
1. Set `NODE_ENV=production` in your environment
2. Configure production database
3. Use a secure JWT secret
4. Set up reverse proxy (nginx/Apache)
5. Configure SSL/TLS

### Docker Deployment
```dockerfile
# Add Dockerfile for containerization
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

#### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in .env
- Verify network connectivity

#### JWT Token Issues
- Clear browser localStorage
- Check JWT_SECRET in .env
- Verify token expiration

#### CORS Issues
- Check FRONTEND_URL in .env
- Verify API endpoint URLs

#### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check existing documentation
- Review error logs for debugging

---

**Built with ❤️ using modern web technologies**
