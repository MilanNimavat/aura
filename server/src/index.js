const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for dev
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }
});
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_change_in_production';

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- Product Routes (Placeholder) ---
// Note: In a real app these should also be in DB
const products = [
  {
    id: 1,
    name: 'Premium Chili Powder',
    description: 'Rich, aromatic chili powder sourced from the finest farms.',
    price: '12.99',
    image: '/assets/chili.jpg',
  },
  {
    id: 2,
    name: 'Cardamom Pods',
    description: 'Fragrant green cardamom pods perfect for desserts and teas.',
    price: '15.49',
    image: '/assets/cardamom.jpg',
  },
  {
    id: 3,
    name: 'Turmeric Root',
    description: 'Vibrant turmeric root with potent anti‑inflammatory properties.',
    price: '9.99',
    image: '/assets/turmeric.jpg',
  },
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

// --- Auth Routes ---
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  
  try {
    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ username: admin.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// --- Rate Routes ---

// Get Routes (Public)
app.get('/api/prices', async (req, res) => {
  try {
    const rates = await prisma.globalRate.findMany({
      orderBy: { id: 'asc' }
    });
    // Parse history string back to JSON for client
    const formattedRates = rates.map(rate => ({
      ...rate,
      id: rate.id.toString(), // Client expects string ID currently
      history: JSON.parse(rate.history)
    }));
    res.json(formattedRates);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching rates' });
  }
});

// --- Trade Compliance AI Mock ---
app.post('/api/trade/lookup', async (req, res) => {
  const { product } = req.body;
  
  // Simulate AI delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  const lowerProd = product.toLowerCase();
  
  let result = {
    hsCode: '0910.99',
    description: 'Spices; other than ginger, saffron, turmeric (curcuma), thyme, bay leaves, curry and other spices.',
    confidence: '98.5%',
    averageTariff: '5.2%',
    markets: [
      { country: 'USA', rate: '0% (GSP)' },
      { country: 'EU', rate: '0% (EBA)' },
      { country: 'China', rate: '25%' }
    ]
  };

  if (lowerProd.includes('cumin')) {
    result = {
      hsCode: '0909.31',
      description: 'Seeds of cumin; neither crushed nor ground.',
      confidence: '99.2%',
      averageTariff: '2.5%',
      markets: [
        { country: 'USA', rate: '0%' },
        { country: 'EU', rate: '0%' },
        { country: 'UK', rate: '0%' }
      ]
    };
  } else if (lowerProd.includes('turmeric')) {
     result = {
      hsCode: '0910.30',
      description: 'Turmeric (Curcuma)',
      confidence: '99.8%',
      averageTariff: '4.0%',
        markets: [
        { country: 'USA', rate: '0%' },
        { country: 'Japan', rate: '3%' },
        { country: 'Canada', rate: '0%' }
      ]
    };
  } else if (lowerProd.includes('chili') || lowerProd.includes('chilli')) {
     result = {
      hsCode: '0904.21',
      description: 'Fruits of the genus Capsicum or of the genus Pimenta, dried, neither crushed nor ground',
      confidence: '97.5%',
      averageTariff: '8.5%',
        markets: [
        { country: 'USA', rate: '2.5%' },
        { country: 'EU', rate: '0%' },
        { country: 'China', rate: '10%' }
      ]
    };
  }

  res.json(result);
});

// Add Rate (Admin)
app.post('/api/rates', authenticateToken, async (req, res) => {
  const { product, grade, price, change, history } = req.body;
  try {
    const newRate = await prisma.globalRate.create({
      data: {
        product,
        grade,
        price: parseFloat(price),
        change: parseFloat(change),
        history: JSON.stringify(history || [])
      }
    });

    // Notify clients
    io.emit('rates_updated');
    res.json(newRate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error adding rate' });
  }
});

// Update Rate (Admin)
app.put('/api/rates/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { product, grade, price, change, history } = req.body;
  
  try {
    const updatedRate = await prisma.globalRate.update({
      where: { id: parseInt(id) },
      data: {
        product,
        grade,
        price: parseFloat(price),
        change: parseFloat(change),
        history: JSON.stringify(history)
      }
    });

    // Notify clients
    io.emit('rates_updated');
    res.json(updatedRate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating rate' });
  }
});

// Delete Rate (Admin)
app.delete('/api/rates/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.globalRate.delete({
      where: { id: parseInt(id) }
    });

    // Notify clients
    io.emit('rates_updated');
    res.json({ message: 'Rate deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting rate' });
  }
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
