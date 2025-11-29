import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import importRoutes from './routes/importRoutes.js';
import { ensureDatabase } from './database/init.js';
import { seedIfEmpty } from './services/productService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/import', importRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Erro interno do servidor' });
});

const start = async () => {
  try {
    // Garante banco/tabelas e produtos iniciais
    await ensureDatabase();
    await seedIfEmpty();
    app.listen(PORT, () => console.log(`Servidor iniciado em http://localhost:${PORT}`));
  } catch (error) {
    console.error('Erro ao iniciar servidor:', error.message);
    process.exit(1);
  }
};

start();
