import { Router, Request, Response } from 'express';
import axios from 'axios';
import logger from '../utils/logger';

const router = Router();

router.get('/health', async (req: Request, res: Response) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    suppliers: {
      supplierA: 'unknown',
      supplierB: 'unknown',
    },
  };

  // Check Supplier A
  try {
    await axios.get('http://localhost:3000/supplierA/hotels?city=delhi', {
      timeout: 2000,
    });
    health.suppliers.supplierA = 'healthy';
  } catch (error) {
    health.suppliers.supplierA = 'unhealthy';
    health.status = 'degraded';
  }

  // Check Supplier B
  try {
    await axios.get('http://localhost:3000/supplierB/hotels?city=delhi', {
      timeout: 2000,
    });
    health.suppliers.supplierB = 'healthy';
  } catch (error) {
    health.suppliers.supplierB = 'unhealthy';
    health.status = 'degraded';
  }

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(health);
});

export default router;
