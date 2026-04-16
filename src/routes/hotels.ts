import { Router, Request, Response } from 'express';
import { Connection, Client } from '@temporalio/client';
import { redisClient } from '../utils/redis';
import { HotelResponse } from '../types/hotel';
import logger from '../utils/logger';
import { config } from '../config';

const router = Router();

router.get('/hotels', async (req: Request, res: Response) => {
  try {
    const { city, minPrice, maxPrice } = req.query;

    if (!city || typeof city !== 'string') {
      return res.status(400).json({ error: 'City parameter is required' });
    }

    const cacheKey = `hotels:${city.toLowerCase()}`;

    // Check Redis cache first
    const cached = await redisClient.get(cacheKey);
    let hotels: HotelResponse[];

    if (cached) {
      logger.info(`Cache hit for city: ${city}`);
      hotels = JSON.parse(cached);
    } else {
      logger.info(`Cache miss for city: ${city}, running workflow`);

      // Connect to Temporal and run workflow
      const connection = await Connection.connect({
        address: config.temporal.address,
      });

      const client = new Client({ connection });

      hotels = await client.workflow.execute('aggregateHotels', {
        args: [city],
        taskQueue: config.temporal.taskQueue,
        workflowId: `hotel-aggregation-${city}-${Date.now()}`,
      });

      // Cache the results for 5 minutes
      await redisClient.setEx(cacheKey, 300, JSON.stringify(hotels));
    }

    // Filter by price if provided
    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice ? parseFloat(minPrice as string) : 0;
      const max = maxPrice ? parseFloat(maxPrice as string) : Infinity;

      hotels = hotels.filter((hotel) => hotel.price >= min && hotel.price <= max);
    }

    res.json(hotels);
  } catch (error: any) {
    logger.error(`Error fetching hotels: ${error.message}`);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
