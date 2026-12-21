const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const { getDatabaseStatus } = require('./config/db');
const notificationService = require('./services/notificationService');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const helmetRoutes = require('./routes/helmetRoutes');
const contactRoutes = require('./routes/contactRoutes');
const monitoringRoutes = require('./routes/monitoringRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const accidentRoutes = require('./routes/accidentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security middleware
app.use(helmet());

const allowedOrigins = [
  config.frontendUrl,
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked: ${origin}`)
      );
    },
    credentials: true,
  })
);

// app.use(
//   cors({
//     origin: (origin, callback) => {
//       if (!origin || allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }
//       return callback(null, true);
//     },
//     credentials: true,
//   })
// );

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

app.get('/', (req, res) => {
  res.json({
    message: 'SMART SI HELMET Backend is running!',
    status: 'OK'
  });
});
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SMART SI HELMET Backend API',
    demoMode: config.demoMode,
    database: getDatabaseStatus(),
    notifications: notificationService.getNotificationConfigStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/helmets', helmetRoutes);
app.use('/api/emergency-contacts', contactRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/accidents', accidentRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
