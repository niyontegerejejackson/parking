/**
 * PSSMS - Parking Space Sales Management System
 * Main Express Server
 */

const express        = require('express');
const cors           = require('cors');
const swaggerUi      = require('swagger-ui-express');
const swaggerSpec    = require('./swagger');
require('dotenv').config();

const connectDB = require('./db');

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Connect to Database ───────────────────────────────────────────────────────
connectDB();

// ─── Swagger UI ───────────────────────────────────────────────────────────────
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: '🅿️ PSSMS API Docs',
    customCss: `
      .swagger-ui .topbar { background: #080c10; border-bottom: 1px solid #21262d; }
      .swagger-ui .topbar .download-url-wrapper { display: none; }
      .swagger-ui .info .title { color: #22c55e; }
      .swagger-ui .scheme-container { background: #0d1117; border: 1px solid #21262d; }
    `,
    swaggerOptions: {
      persistAuthorization: true,   // keeps the auth token between page refreshes
      displayRequestDuration: true, // shows how long each request took
      filter: true,                 // enables search/filter bar
      tryItOutEnabled: true         // opens "Try it out" by default
    }
  })
);

// Raw JSON spec endpoint (useful for importing into Postman)
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/users',    require('./routes/users'));
app.use('/api/cars',     require('./routes/cars'));
app.use('/api/slots',    require('./routes/parkingSlots'));
app.use('/api/records',  require('./routes/parkingRecords'));
app.use('/api/payments', require('./routes/payments'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🅿️ PSSMS Backend is running!',
    version: '1.0.0',
    docs: 'http://localhost:5000/api-docs',
    endpoints: ['/api/users', '/api/cars', '/api/slots', '/api/records', '/api/payments']
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 PSSMS Server running on http://localhost:${PORT}`);
  console.log(`📚 Swagger Docs  → http://localhost:${PORT}/api-docs`);
  console.log(`📄 Raw JSON Spec → http://localhost:${PORT}/api-docs.json`);
});
