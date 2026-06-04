import { Injectable, signal } from '@angular/core';
import { Product, ProductInput } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly items = signal<Product[]>(this.generateMock());

  readonly products = this.items.asReadonly();

  getAll(): Product[] {
    return this.items();
  }

  getById(id: number): Product | undefined {
    return this.items().find((p) => p.id === id);
  }

  create(input: ProductInput): Product {
    const id = Math.max(0, ...this.items().map((p) => p.id)) + 1;
    const today = new Date().toISOString().split('T')[0];
    const product: Product = {
      id,
      ...input,
      created_at: input.created_at ?? today,
      updated: input.updated ?? today,
    };
    this.items.update((list) => [...list, product]);
    return product;
  }

  update(id: number, input: Partial<ProductInput>): Product | undefined {
    const today = new Date().toISOString().split('T')[0];
    let updated: Product | undefined;
    this.items.update((list) =>
      list.map((p) => {
        if (p.id !== id) return p;
        updated = { ...p, ...input, updated: today };
        return updated;
      })
    );
    return updated;
  }

  delete(id: number): void {
    this.items.update((list) => list.filter((p) => p.id !== id));
  }

  private generateMock(): Product[] {
    const brands = ['Apple', 'Samsung', 'Sony', 'Nike', 'Adidas', 'Logitech', 'Dell', 'HP'];
    const categories = ['Electronics', 'Clothing', 'Home', 'Sports', 'Accessories', 'Computers'];
    const names = ['UltraBook', 'SmartWatch', 'Headphones', 'Running Shoes', 'Backpack', '4K Monitor'];
    return Array.from({ length: 24 }, (_, i) => {
      const n = i + 1;
      const brand = brands[i % brands.length];
      const category = categories[i % categories.length];
      return {
        id: n,
        sku: `SKU-${1000 + n}`,
        name: `${brand} ${names[i % names.length]} ${n}`,
        description: `High-quality ${category.toLowerCase()} product from ${brand}.`,
        qty: Math.floor(Math.random() * 200) + 5,
        price: parseFloat((Math.random() * 450 + 19).toFixed(2)),
        category,
        brand,
        mainimage: `https://picsum.photos/id/${(i % 70) + 10}/300/200`,
        width: Math.floor(Math.random() * 50) + 10,
        height: Math.floor(Math.random() * 40) + 5,
        weight: parseFloat((Math.random() * 2.5 + 0.2).toFixed(1)),
        created_at: new Date(Date.now() - n * 86400000).toISOString().split('T')[0],
        updated: new Date().toISOString().split('T')[0],
        status: n % 5 === 0 ? 'inactive' : 'active',
      };
    });
  }
}
