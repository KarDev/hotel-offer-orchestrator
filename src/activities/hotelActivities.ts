import axios from 'axios';
import { Hotel, SupplierResponse } from '../types/hotel';
import logger from '../utils/logger';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

export async function fetchSupplierA(city: string): Promise<SupplierResponse> {
  try {
    logger.info(`Fetching hotels from Supplier A for ${city}`);
    const response = await axios.get(`${BASE_URL}/supplierA/hotels`, {
      params: { city },
      timeout: 5000,
    });

    return {
      hotels: response.data,
      supplier: 'Supplier A',
    };
  } catch (error: any) {
    logger.error(`Supplier A fetch failed: ${error.message}`);
    // Return empty array if supplier is down
    return {
      hotels: [],
      supplier: 'Supplier A',
    };
  }
}

export async function fetchSupplierB(city: string): Promise<SupplierResponse> {
  try {
    logger.info(`Fetching hotels from Supplier B for ${city}`);
    const response = await axios.get(`${BASE_URL}/supplierB/hotels`, {
      params: { city },
      timeout: 5000,
    });

    return {
      hotels: response.data,
      supplier: 'Supplier B',
    };
  } catch (error: any) {
    logger.error(`Supplier B fetch failed: ${error.message}`);
    // Return empty array if supplier is down
    return {
      hotels: [],
      supplier: 'Supplier B',
    };
  }
}
