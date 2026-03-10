require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const connectDB = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const clientRoutes = require('./routes/clients');
const factureRoutes = require('./routes/factures');
const statsRoutes = require('./routes/stats');
const { paiementRouter, actionRouter } = require('./routes/paiementsActions');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Recouvra+ API Docs',
  customCss: '.swagger-ui .topbar { background-color: #1a56db; }',
}));

// Routes API
const BASE = '/api/v1';
app.use(`${BASE}/auth`, authRoutes);
app.use(`${BASE}/users`, userRoutes);
app.use(`${BASE}/clients`, clientRoutes);
app.use(`${BASE}/factures`, factureRoutes);
app.use(`${BASE}/paiements`, paiementRouter);
app.use(`${BASE}/actions`, actionRouter);
app.use(`${BASE}/stats`, statsRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', app: 'Recouvra+', version: '1.0.0' }));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: `Route non trouvée: ${req.method} ${req.path}` }));

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Recouvra+ démarré sur http://localhost:${PORT}`);
      console.log(`Documentation Swagger: http://localhost:${PORT}/api-docs`);
    });
  });
}

module.exports = app;
