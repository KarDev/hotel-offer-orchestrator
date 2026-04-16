export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  city: string;
  commissionPct: number;
}

export interface HotelResponse {
  name: string;
  price: number;
  supplier: string;
  commissionPct: number;
}

export interface SupplierResponse {
  hotels: Hotel[];
  supplier: string;
}
