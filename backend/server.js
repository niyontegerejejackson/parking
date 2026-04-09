const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./db');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', require('./Routes/users'));
app.use('/api/cars', require('./Routes/cars'));
app.use('/api/parkingSlot', require('./Routes/parkingSlot'));
app.use('/api/payment', require('./Routes/payment'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});