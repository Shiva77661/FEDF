const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend as static files
app.use(express.static(path.join(__dirname, '../frontend')));

// ── API Routes ────────────────────────────────────────────────
app.use('/auth',  require('./routes/authRoutes'));
app.use('/books', require('./routes/bookRoutes'));
app.use('/users', require('./routes/userRoutes'));
app.use('/',      require('./routes/issueRoutes')); // /issue-book, /return-book, /issued-books/*

// ── Fallback SPA handler (serve login.html for unknown GETs) ─
app.use((req, res, next) => {
  const apiPrefixes = ['/auth', '/books', '/users', '/issue-book', '/return-book', '/issued-books'];
  const isApi = apiPrefixes.some(p => req.path.startsWith(p));
  if (req.method === 'GET' && !isApi) {
    return res.sendFile(path.join(__dirname, '../frontend/login.html'));
  }
  next();
});

// ── Global error handler ──────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ message: 'Internal server error' });
});

// ── Connect to MongoDB, auto-seed, then start ─────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅  MongoDB connected');

    // Auto-populate sample data if the database is fresh
    const { autoSeedIfEmpty } = require('./seed');
    await autoSeedIfEmpty();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀  Server  → http://localhost:${PORT}`);
      console.log(`📚  Open    → http://localhost:${PORT}/login.html`);
    });
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1);
  });
