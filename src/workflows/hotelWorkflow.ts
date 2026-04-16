import { proxyActivities } from '@temporalio/workflow';
import type * as activities from '../activities/hotelActivities';
import { HotelResponse } from '../types/hotel';

const { fetchSupplierA, fetchSupplierB } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 seconds',
});

export async function aggregateHotels(city: string): Promise<HotelResponse[]> {
  // Fetch from both suppliers in parallel
  const [supplierAResult, supplierBResult] = await Promise.all([
    fetchSupplierA(city),
    fetchSupplierB(city),
  ]);

  // Combine all hotels
  const allHotels = [
    ...supplierAResult.hotels.map((h) => ({ ...h, supplier: supplierAResult.supplier })),
    ...supplierBResult.hotels.map((h) => ({ ...h, supplier: supplierBResult.supplier })),
  ];

  // Deduplicate by hotel name, keeping the cheaper one
  const hotelMap = new Map<string, HotelResponse>();

  allHotels.forEach((hotel) => {
    const existing = hotelMap.get(hotel.name);

    if (!existing || hotel.price < existing.price) {
      hotelMap.set(hotel.name, {
        name: hotel.name,
        price: hotel.price,
        supplier: hotel.supplier,
        commissionPct: hotel.commissionPct,
      });
    }
  });

  return Array.from(hotelMap.values());
}
