import { Router, Request, Response } from 'express';
import { supplierAData, supplierBData } from '../utils/mockData';
import logger from '../utils/logger';

const router = Router();

router.get('/supplierA/hotels', (req: Request, res: Response) => {
  const { city } = req.query;

  logger.info(`Supplier A called for city: ${city}`);

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  const filtered = supplierAData.filter(
    (hotel) => hotel.city.toLowerCase() === (city as string).toLowerCase()
  );

  res.json(filtered);
});

router.get('/supplierB/hotels', (req: Request, res: Response) => {
  const { city } = req.query;

  logger.info(`Supplier B called for city: ${city}`);

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  const filtered = supplierBData.filter(
    (hotel) => hotel.city.toLowerCase() === (city as string).toLowerCase()
  );

  res.json(filtered);
});

export default router;
