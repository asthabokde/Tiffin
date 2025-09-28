const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ===== MongoDB Connection =====
const mongoURL = 'mongodb+srv://Astha777:Astha123@cluster0.sto3juo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'; // <-- आपका MongoDB URL यहाँ डालें
mongoose.connect(mongoURL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// ===== User Schema =====
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', userSchema, 'Users'); // <-- आपका collection name यहाँ डालें

// ===== Register Endpoint =====
app.post('/register', async (req, res) => {
  console.log('Register request received:', req.body);
  const { email, password } = req.body;
  if (!email || !password) {
    console.log('Missing email or password');
    return res.status(400).json({ error: 'Email and password required' });
  }
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('Email already exists:', email);
      return res.status(400).json({ error: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed });
    await user.save();
    console.log('User saved successfully:', email);
    res.json({ message: 'Registration successful' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ===== Login Endpoint =====
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });
    res.json({ message: 'Login successful' });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ===== Admin Login Endpoint =====
app.post('/admin/login', async (req, res) => {
  const { email, password } = req.body;
  
  // Admin credentials (you can change these)
  const ADMIN_EMAIL = 'admin@tiffin.com';
  const ADMIN_PASSWORD = 'admin123';
  
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    res.json({ message: 'Admin login successful', isAdmin: true });
  } else {
    res.status(400).json({ error: 'Invalid admin credentials' });
  }
});

// ===== Get All Users Endpoint (Admin Only) =====
app.get('/admin/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }); // Exclude password field
    res.json({ users, total: users.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ===== Static Files (after API routes) =====
app.use(express.static(path.join(__dirname)));

// ===== Start Server =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));