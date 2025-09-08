const dotenv = require('dotenv');
 
dotenv.config();

const express = require('express');
const cors = require('cors');
const app = express();
const connectToDB = require('./db/db');
const userRoutes = require('./routes/user.routes');
const captainRoutes = require('./routes/captain.routes');
const cookieParser = require('cookie-parser');

// Connect DB
connectToDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Test route
app.get('/', (req, res) => {
  res.send("hello");
});

// Routes
app.use("/api", userRoutes);
app.use("/api/captains", captainRoutes);

module.exports = app;
