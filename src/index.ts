import express from 'express';
import { config } from './config';
import { initRedis } from './utils/redis';
import logger from './utils/logger';
import suppliersRouter from './routes/suppliers';
import hotelsRouter from './routes/hotels';
import healthRouter from './routes/health';

const app = express();

app.use(express.json());

// Routes
app.use('/', suppliersRouter);
app.use('/api', hotelsRouter);
app.use('/', healthRouter);

async function start() {
  try {
    await initRedis();
    logger.info('Redis initialized');

    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
    });
  } catch (error: any) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

start();
