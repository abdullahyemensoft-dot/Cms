import { Injectable, signal } from '@angular/core';
import { Product, ProductInput } from '../models/product.model';

/**
 * UNDER THE HOOD: Angular Service Lifecycle
 * 
 * When this service is provided in 'root':
 * 1. Angular compiler reads @Injectable metadata
 * 2. Adds service to ModuleInjector at the root level
 * 3. Creates single instance when first requested (lazy initialization)
 * 4. Service persists for entire app lifetime (singleton)
 * 5. All components get same instance via DI
 * 
 * Memory Management: Services are never destroyed in root
 * → Be careful with large data or subscriptions
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  /**
   * SIGNAL-BASED STATE MANAGEMENT
   * 
   * Why signals for products? Benefits:
   * 1. Fine-grained reactivity - Only components using products update
   * 2. No change detection overhead - No zone.js polling
   * 3. Predictable data flow - Unidirectional
   * 4. Easy debugging - Signal graph can be inspected
   * 
   * UNDER THE HOOD: Signal Memory Layout
   * 
   * Signal internally stores:
   * - value: T (current value)
   * - version: number (for change detection)
   * - consumerNodes: Set<ReactiveNode> (dependencies)
   * - producerNodes: Set<ReactiveNode> (dependents)
   */
  private readonly items = signal<Product[]>(this.generateMock());

  /**
   * Readonly exposure pattern
   * 
   * This creates a read-only view while maintaining write access privately.
   * Components can subscribe to changes but cannot modify directly.
   * 
   * UNDER THE HOOD:
   * asReadonly() returns a new Signal instance without write methods
   * - Same underlying value reference
   * - get() method preserved
   * - set() and update() methods removed from type
   */
  readonly products = this.items.asReadonly();

  /**
   * Get all products (non-reactive snapshot)
   * 
   * USE CASE: When you need one-time data without reactivity
   * EXAMPLE: Generating a report, calculating totals, print view
   * 
   * @returns Current product array
   */
  getAll(): Product[] {
    return this.items();
  }

  /**
   * Find product by ID
   * 
   * PERFORMANCE: O(n) time complexity
   * For better performance with large catalogs (>1000 products):
   * - Consider using Map<id, Product>
   * - Implement index-based search
   * - Add caching layer
   * 
   * @param id - Product identifier
   * @returns Product if found, undefined otherwise
   */
  getById(id: number): Product | undefined {
    return this.items().find((p) => p.id === id);
  }

  /**
   * Create new product with auto-generated fields
   * 
   * E-COMMERCE SPECIFIC PATTERNS:
   * 1. ID Generation: Sequential based on max existing ID
   * 2. Date Handling: Nullish coalescing (??) operator for defaults
   * 3. SKU not generated here - would be handled by backend typically
   * 
   * UNDER THE HOOD: Nullish Coalescing (??) vs OR (||)
   * 
   * input.created_at ?? today
   * - Only uses today if created_at is null or undefined
   * - Empty string '' or 0 would keep original value
   * 
   * input.created_at || today (BAD for this use case)
   * - Would replace '', 0, false, NaN as well
   * - Could accidentally override valid falsy values
   * 
   * @param input - Product data without id/timestamps
   * @returns Newly created product
   */
  create(input: ProductInput): Product {
    /**
     * ID GENERATION ALGORITHM:
     * 
     * Step 1: this.items().map(p => p.id)  → [1, 2, 3, 5, 8, 13...]
     * Step 2: ... spread operator          → 1, 2, 3, 5, 8, 13...
     * Step 3: Math.max(0, ...ids)          → 13 (max ID)
     * Step 4: +1                            → 14 (next ID)
     * 
     * Edge case: Empty array
     * Math.max(0, ...[]) → Math.max(0) → 0 + 1 = 1 (works correctly)
     */
    const id = Math.max(0, ...this.items().map((p) => p.id)) + 1;
    
    /**
     * DATE HANDLING PATTERN:
     * 
     * toISOString() returns: "2026-06-04T15:30:00.000Z"
     * split('T') returns: ["2026-06-04", "15:30:00.000Z"]
     * [0] picks: "2026-06-04"
     * 
     * This format is:
     * - Sortable (YYYY-MM-DD works lexicographically)
     * - Human readable
     * - Database compatible (SQL DATE type)
     * - Timezone naive (store as UTC)
     */
    const today = new Date().toISOString().split('T')[0];
    
    const product: Product = {
      id,
      ...input,
      // Use provided date or fallback to today
      created_at: input.created_at ?? today,
      updated: input.updated ?? today,
    };
    
    /**
     * IMMUTABLE UPDATE PATTERN:
     * 
     * Why spread operator creates new array:
     * [...list, product]
     * 
     * Memory representation:
     * Old array: [obj1, obj2, obj3] (reference 0x123)
     * New array: [obj1, obj2, obj3, product] (reference 0x456)
     * 
     * Benefits:
     * - Preserves old state for time travel
     * - Angular change detection works by reference
     * - No mutation side effects
     */
    this.items.update((list) => [...list, product]);
    return product;
  }

  /**
   * Update existing product partially
   * 
   * E-COMMERCE SPECIFIC:
   * - Partial updates allow updating price without touching description
   * - Timestamp automatically updates on any change
   * - Immutable pattern prevents accidental mutations
   * 
   * UNDER THE HOOD: Array.map() for immutability
   * 
   * Example state transformation:
   * Before: [P1(id:1), P2(id:2), P3(id:3), P4(id:4)]
   * Update: update(3, { price: 99.99, status: 'active' })
   * 
   * map() execution:
   * Iteration 1: P1.id(1) !== 3 → return P1 (unchanged)
   * Iteration 2: P2.id(2) !== 3 → return P2 (unchanged)
   * Iteration 3: P3.id(3) === 3 → 
   *   updated = {...P3, price:99.99, status:'active', updated:today}
   *   return updated
   * Iteration 4: P4.id(4) !== 3 → return P4 (unchanged)
   * 
   * After: [P1, P2, updatedP3, P4]
   * 
   * @param id - Product ID to update
   * @param input - Partial product data (any fields can be updated)
   * @returns Updated product or undefined if not found
   */
  update(id: number, input: Partial<ProductInput>): Product | undefined {
    const today = new Date().toISOString().split('T')[0];
    let updated: Product | undefined;
    
    this.items.update((list) =>
      list.map((p) => {
        if (p.id !== id) return p;
        
        /**
         * SPREAD ORDER MATTERS:
         * 
         * { ...p, ...input, updated: today }
         * 
         * 1. {...p} - Copy all existing product properties
         * 2. {...input} - Override with update values
         * 3. updated: today - Force timestamp to current date
         * 
         * If input also contains 'updated' field, the explicit
         * 'updated: today' at the end would override it.
         * This ensures timestamp always reflects last update time.
         */
        updated = { ...p, ...input, updated: today };
        return updated;
      })
    );
    return updated;
  }

  /**
   * Delete product by ID
   * 
   * UNDER THE HOOD: Array.filter()
   * 
   * filter() creates new array with elements that pass the test:
   * 
   * Example: delete(2)
   * 
   * Original: [P1(id:1), P2(id:2), P3(id:3), P4(id:4)]
   * 
   * filter logic:
   * P1: p.id !== 2 → true → keep
   * P2: p.id !== 2 → false → remove
   * P3: p.id !== 2 → true → keep
   * P4: p.id !== 2 → true → keep
   * 
   * Result: [P1, P3, P4]
   * 
   * Time complexity: O(n) - traverses entire array
   * 
   * @param id - Product ID to delete
   */
  delete(id: number): void {
    this.items.update((list) => list.filter((p) => p.id !== id));
  }

  /**
   * Generate mock product data for development
   * 
   * E-COMMERCE MOCK DATA PATTERNS:
   * 
   * 1. SKU Generation: Sequential with prefix
   * 2. Price: Random with 2 decimal places (currency standard)
   * 3. Dimensions: Realistic ranges (width 10-60cm, height 5-45cm)
   * 4. Weight: Light to medium products (0.2-2.7 kg)
   * 5. Status: 20% inactive (when n % 5 === 0)
   * 
   * UNDER THE HOOD: Array.from() with mapping
   * 
   * Array.from({ length: 24 }, (_, i) => {...})
   * 
   * Parameters:
   * - First arg: array-like object with length property
   * - Second arg: map function
   * - _ (first param): current value (unused)
   * - i (second param): index 0-23
   * 
   * This is more efficient than Array(24).fill().map()
   * because it creates and maps in single pass.
   * 
   * @returns Array of 24 mock products with realistic e-commerce data
   */
  private generateMock(): Product[] {
    // E-commerce specific mock data arrays
    const brands = ['Apple', 'Samsung', 'Sony', 'Nike', 'Adidas', 'Logitech', 'Dell', 'HP'];
    const categories = ['Electronics', 'Clothing', 'Home', 'Sports', 'Accessories', 'Computers'];
    const names = ['UltraBook', 'SmartWatch', 'Headphones', 'Running Shoes', 'Backpack', '4K Monitor'];
    
    return Array.from({ length: 24 }, (_, i) => {
      const n = i + 1;
      
      /**
       * CYCLING PATTERN with modulo operator:
       * 
       * brands[i % brands.length]
       * When brands.length = 8:
       * i: 0→0, 1→1, 2→2, 3→3, 4→4, 5→5, 6→6, 7→7, 8→0, 9→1...
       * This rotates through all brands evenly
       */
      const brand = brands[i % brands.length];
      const category = categories[i % categories.length];
      
      return {
        id: n,
        
        /**
         * SKU (Stock Keeping Unit) pattern:
         * SKU-1001, SKU-1002, SKU-1003...
         * Unique identifier for inventory management
         * In real app, might include category/brand prefixes
         */
        sku: `SKU-${1000 + n}`,
        
        /**
         * Product name combines brand, model, and number
         * Example: "Apple UltraBook 5", "Samsung SmartWatch 6"
         * Makes each product unique while realistic
         */
        name: `${brand} ${names[i % names.length]} ${n}`,
        
        description: `High-quality ${category.toLowerCase()} product from ${brand}.`,
        
        /**
         * QUANTITY: Random between 5-204 units
         * Realistic inventory levels (not zero, not massive)
         * Math.random() → 0-0.999..., *200 → 0-199.8, +5 → 5-204.8
         * Math.floor() removes decimal
         */
        qty: Math.floor(Math.random() * 200) + 5,
        
        /**
         * PRICE: toFixed(2) for currency standard
         * parseFloat() converts string back to number
         * Range: $19.00 to $469.00
         * (Math.random() * 450) → 0-449.99, +19 → 19-468.99
         */
        price: parseFloat((Math.random() * 450 + 19).toFixed(2)),
        
        category,
        brand,
        
        /**
         * IMAGE URL: picsum.photos provides random stock photos
         * ID ranges from 10-79 ensures variety
         * Different products get different images
         */
        mainimage: `https://picsum.photos/id/${(i % 70) + 10}/300/200`,
        
        /**
         * DIMENSIONS: Realistic physical product sizes
         * width: 10-60 cm
         * height: 5-45 cm
         */
        width: Math.floor(Math.random() * 50) + 10,
        height: Math.floor(Math.random() * 40) + 5,
        
        /**
         * WEIGHT: 0.2-2.7 kg with 1 decimal
         * Light enough for consumer products
         */
        weight: parseFloat((Math.random() * 2.5 + 0.2).toFixed(1)),
        
        /**
         * CREATED_AT: Spread over last n days
         * n * 86400000 → milliseconds in n days
         * 86400000 = 24 * 60 * 60 * 1000
         * Date.now() - n days → past date
         */
        created_at: new Date(Date.now() - n * 86400000).toISOString().split('T')[0],
        
        /**
         * UPDATED: Always today (assumes recently updated)
         * In real app, would track actual update time
         */
        updated: new Date().toISOString().split('T')[0],
        
        /**
         * STATUS PATTERN: 20% inactive (when divisible by 5)
         * n % 5 === 0 → true for n = 5, 10, 15, 20
         * Rest are 'active'
         * Realistic product lifecycle status
         */
        status: n % 5 === 0 ? 'inactive' : 'active',
      };
    });
  }
}

/**
 * SHOPPING CART INTEGRATION EXAMPLE:
 * 
 * @Component({...})
 * export class ProductListComponent {
 *   constructor(private productService: ProductService) {}
 *   
 *   // Reactive products with auto-updating UI
 *   products = this.productService.products;
 *   
 *   // Track inventory levels
 *   getLowStockProducts() {
 *     return this.productService.getAll().filter(p => p.qty < 10);
 *   }
 *   
 *   // Update price with sale
 *   applySale(productId: number, discountPercent: number) {
 *     const product = this.productService.getById(productId);
 *     if (product) {
 *       const newPrice = product.price * (1 - discountPercent / 100);
 *       this.productService.update(productId, { 
 *         price: parseFloat(newPrice.toFixed(2))
 *       });
 *     }
 *   }
 *   
 *   // Bulk status update
 *   activateProducts(ids: number[]) {
 *     ids.forEach(id => {
 *       this.productService.update(id, { status: 'active' });
 *     });
 *   }
 * }
 */

/**
 * PERFORMANCE OPTIMIZATIONS FOR LARGE CATALOGS:
 * 
 * 1. Virtual Scrolling:
 *    - Use CDK virtual scroll for 1000+ products
 *    - Only render visible items
 * 
 * 2. Pagination:
 *    - Add getPage(page: number, pageSize: number) method
 *    - Use slice() on the signal
 * 
 * 3. Filtering:
 *    - Create computed signals for filtered views
 *    - Example: activeProducts = computed(() => 
 *        this.products().filter(p => p.status === 'active'))
 * 
 * 4. Indexing:
 *    - Maintain Map<id, Product> for O(1) lookups
 *    - Sync with array when needed for ordering
 * 
 * 5. Debouncing:
 *    - For search/filter inputs
 *    - Use rxjs debounceTime with signal
 */

/**
 * REAL API INTEGRATION PATTERN:
 * 
 * Instead of generateMock(), use HTTP client:
 * 
 * constructor(private http: HttpClient) {
 *   this.loadProducts();
 * }
 * 
 * private loadProducts() {
 *   this.http.get<Product[]>('/api/products')
 *     .subscribe(products => {
 *       this.items.set(products);
 *     });
 * }
 * 
 * create(input: ProductInput): Observable<Product> {
 *   return this.http.post<Product>('/api/products', input)
 *     .pipe(tap(newProduct => {
 *       this.items.update(list => [...list, newProduct]);
 *     }));
 * }
 */ 