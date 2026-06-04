export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  qty: number;
  price: number;
  category: string;
  brand: string;
  mainimage: string;
  width: number;
  height: number;
  weight: number;
  created_at: string;
  updated: string;
  status: 'active' | 'inactive';
}

export type ProductInput = Omit<Product, 'id' | 'created_at' | 'updated'> & {
  created_at?: string;
  updated?: string;
};
