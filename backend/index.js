const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');

dotenv.config();
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/cars', require('./src/routes/carRoutes'));
app.use('/api/repairs', require('./src/routes/repairRoutes'));
app.use('/api/expenses', require('./src/routes/expenseRoutes'));
app.use('/api/offices', require('./src/routes/officeRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
// Root Endpoint
app.get('/', (req, res) => {
  res.send('Fleet Repair Expense API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});