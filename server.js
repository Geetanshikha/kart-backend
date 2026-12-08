require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerUiOptions = require('./config/swaggerUI');

const pool = require('./config/db');
const swaggerSpec = require('./config/swagger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in .env');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.set('trust proxy', 1);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Slow down brute-force login attempts
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false }));

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [System]
 *     summary: Health check (also verifies the database)
 *     responses:
 *       200: { description: API and database are up }
 *       503: { description: Database unreachable }
 */
app.get('/health', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT NOW()');
    res.json({ status: 'ok', time: rows[0].now });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({ status: 'error', message: 'Database unreachable' });
  }
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/profile', require('./routes/profile.routes'));
app.use('/api/products', require('./routes/products.routes'));
app.use('/api/favorites', require('./routes/favorites.routes'));
app.use('/api/cart', require('./routes/cart.routes'));
app.use('/api', require('./routes/checkout.routes')); // /api/checkout and /api/orders

app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Docs: http://localhost:${PORT}/api-docs`);
});

// Close cleanly when the host restarts or stops the app
const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
