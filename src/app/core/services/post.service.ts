import { Injectable, signal } from '@angular/core';
import { Post, PostInput } from '../models/post.model';

/**
 * UNDER THE HOOD: @Injectable Decorator
 * 
 * What Angular does:
 * 1. Adds metadata to the PostService class
 * 2. Tells Angular's DI (Dependency Injection) system how to create/manage this service
 * 3. When 'providedIn: 'root'' is set, Angular:
 *    - Registers service with the root injector during compilation
 *    - Creates a single instance (singleton) at app startup
 *    - Makes it available to any component that requests it
 * 
 * The compiled JavaScript roughly becomes:
 * PostService.ɵprov = {
 *   factory: () => new PostService(),
 *   token: PostService,
 *   providedIn: 'root'
 * };
 */
@Injectable({ providedIn: 'root' })
export class PostService {
  /**
   * UNDER THE HOOD: Angular Signal
   * 
   * A Signal is a reactive primitive that tracks value changes.
   * 
   * Internal implementation (simplified):
   * 
   * class Signal<T> {
   *   private value: T;
   *   private consumers = new Set<ReactiveContext>();
   *   
   *   constructor(initialValue: T) {
   *     this.value = initialValue;
   *   }
   *   
   *   // Called when value is read
   *   get(): T {
   *     const currentContext = getCurrentReactiveContext();
   *     if (currentContext) {
   *       this.consumers.add(currentContext); // Track dependency
   *     }
   *     return this.value;
   *   }
   *   
   *   // Called when value is written
   *   set(newValue: T): void {
   *     if (this.value !== newValue) {
   *       this.value = newValue;
   *       this.notifyConsumers(); // Trigger updates
   *     }
   *   }
   * }
   * 
   * Benefits over traditional state:
   * - No zone.js needed (more performance)
   * - Fine-grained updates (only changed parts re-render)
   * - Predictable change detection
   */
  private readonly items = signal<Post[]>(this.generateMock());

  /**
   * UNDER THE HOOD: asReadonly()
   * 
   * Creates a read-only view of the signal:
   * 
   * asReadonly(): Signal<Post[]> {
   *   return {
   *     get: () => this.items.get(), // Can read value
   *     // No set() or update() methods exposed
   *     [SIGNAL]: true
   *   };
   * }
   * 
   * This prevents components from directly modifying state,
   * enforcing the single-responsibility pattern where only
   * services should mutate data.
   */
  readonly posts = this.items.asReadonly();

  /**
   * Get all posts (synchronous snapshot)
   * 
   * PERFORMANCE NOTE: This returns the current value immediately.
   * For reactive updates, components should use the 'posts' signal.
   * 
   * UNDER THE HOOD: this.items() calls signal.get()
   * 
   * Example usage in component:
   * const allPosts = this.postService.getAll(); // Plain array
   * vs
   * const postsSignal = this.postService.posts; // Reactive signal
   */
  getAll(): Post[] {
    return this.items();
  }

  /**
   * Find post by ID using linear search
   * 
   * TIME COMPLEXITY: O(n) - traverses entire array in worst case
   * 
   * UNDER THE HOOD:
   * 1. this.items() gets current array from signal
   * 2. .find() executes predicate on each element
   * 3. Returns first match or undefined
   * 
   * OPTIMIZATION TIP: For large datasets (>1000 items),
   * consider using Map<id, Post> instead of array.
   * 
   * @param id - Unique post identifier
   * @returns Post object if found, undefined otherwise
   */
  getById(id: number): Post | undefined {
    return this.items().find((p) => p.id === id);
  }

  /**
   * Create new post with auto-generated fields
   * 
   * UNDER THE HOOD - Step by step:
   * 
   * 1. ID Generation:
   *    this.items().map(p => p.id)     -> Get all IDs [1,2,3...]
   *    ... spread operator              -> Spread as arguments
   *    Math.max(0, ...ids)             -> Find max ID or 0 if empty
   *    +1                               -> Next sequential ID
   * 
   * 2. Date Generation:
   *    new Date()                       -> Current UTC time
   *    .toISOString()                   -> "2026-06-04T15:30:00.000Z"
   *    .split('T')[0]                   -> "2026-06-04"
   * 
   * 3. State Update:
   *    this.items.update(current => [...current, newItem])
   *    
   *    update() internally:
   *    - Gets current value
   *    - Calls updater function with current value
   *    - If new value !== old value, triggers all consumers
   * 
   * @param input - Post data without id/timestamps (PostInput type)
   * @returns Newly created Post with generated fields
   */
  create(input: PostInput): Post {
    // Calculate next ID - handles empty array case with Math.max(0, ...)
    const id = Math.max(0, ...this.items().map((p) => p.id)) + 1;
    
    // Generate consistent date format (YYYY-MM-DD)
    const today = new Date().toISOString().split('T')[0];
    
    // Merge auto-generated fields with user input
    const post: Post = { 
      id, 
      ...input, 
      created_at: today, 
      updated: today     // Both creation and update timestamps same initially
    };
    
    // Immutable update: create new array with existing items + new post
    this.items.update((list) => [...list, post]);
    return post;
  }

  /**
   * Partially update existing post
   * 
   * UNDER THE HOOD - Immutability Pattern:
   * 
   * Why create new array instead of mutating?
   * 
   * Mutable (BAD):
   * this.items().push(post)           // Direct mutation
   * 
   * Immutable (GOOD):
   * this.items.update(list => [...list, post])  // New array
   * 
   * Benefits of immutability:
   * 1. Change detection: Angular can detect changes by reference
   * 2. Time travel debugging: Old state preserved
   * 3. No side effects: Original data remains intact
   * 4. Predictable: Functions always return same output for same input
   * 
   * Partial<PostInput> utility type:
   * - Makes all properties of PostInput optional
   * - Allows updating only specific fields: update(1, { title: 'New Title' })
   * - Other fields remain unchanged
   * 
   * @param id - ID of post to update
   * @param input - Partial update data (any subset of PostInput fields)
   * @returns Updated post if found, undefined otherwise
   */
  update(id: number, input: Partial<PostInput>): Post | undefined {
    const today = new Date().toISOString().split('T')[0];
    let updated: Post | undefined;
    
    /**
     * UNDER THE HOOD: Array.map() for immutable update
     * 
     * Original array:    [post1, post2, post3, post4]
     * Update id: 3
     * 
     * map() iteration:
     * - post1 (id=1): id !== 3 -> return post1 (unchanged)
     * - post2 (id=2): id !== 3 -> return post2 (unchanged)
     * - post3 (id=3): id === 3 -> return merged {...post3, ...input, updated: today}
     * - post4 (id=4): id !== 3 -> return post4 (unchanged)
     * 
     * Result: [post1, post2, updatedPost3, post4]
     */
    this.items.update((list) =>
      list.map((p) => {
        if (p.id !== id) return p;  // Leave other posts unchanged
        
        // Create new object with spread operator (shallow copy)
        // Order matters: existing post first, then updates override
        updated = { ...p, ...input, updated: today };
        return updated;
      })
    );
    return updated;
  }

  /**
   * Delete post by ID
   * 
   * UNDER THE HOOD: Array.filter()
   * 
   * Original array: [post1, post2, post3, post4]
   * Delete id: 2
   * 
   * filter() logic:
   * - post1: id !== 2 -> true  -> keep
   * - post2: id !== 2 -> false -> remove
   * - post3: id !== 2 -> true  -> keep
   * - post4: id !== 2 -> true  -> keep
   * 
   * Result: [post1, post3, post4]
   * 
   * @param id - ID of post to delete
   */
  delete(id: number): void {
    this.items.update((list) => list.filter((p) => p.id !== id));
  }

  /**
   * Generate realistic mock data for development
   * 
   * UNDER THE HOOD - Data generation techniques:
   * 
   * 1. Slug generation:
   *    "Getting Started with Angular 19"
   *    .toLowerCase()                    -> "getting started with angular 19"
   *    .replace(/[^a-z0-9]+/g, '-')     -> Replace non-alphanumeric with hyphens
   *    .replace(/(^-|-$)/g, '')         -> Remove leading/trailing hyphens
   *    Result: "getting-started-with-angular-19"
   * 
   * 2. Tag ID cycling:
   *    i % 5           -> Cycles 0,1,2,3,4,0,1,2,3,4...
   *    (i+1) % 5       -> Offset by 1 for variety
   *    Result: Each post gets 2 different tags
   * 
   * 3. Date distribution:
   *    n * 172800000   -> 2 days in milliseconds (86400000 * 2)
   *    Creates posts spaced 2 days apart
   * 
   * @returns Array of mock posts with realistic data
   */
  private generateMock(): Post[] {
    const titles = [
      'Getting Started with Angular 19',
      'Building a CMS Dashboard',
      'TypeScript Best Practices',
      'Responsive Admin UI Patterns',
      'State Management with Signals',
    ];
    
    return titles.map((title, i) => {
      const n = i + 1;
      
      // Slug generation: convert "Hello World" to "hello-world"
      const slug = title
        .toLowerCase()                    // Convert to lowercase
        .replace(/[^a-z0-9]+/g, '-')     // Replace spaces/special chars with hyphens
        .replace(/(^-|-$)/g, '');        // Remove hyphens from start/end
      
      return {
        id: n,
        title,
        slug,
        excerpt: `A short introduction to ${title.toLowerCase()}.`,
        content: `Full article content for "${title}". Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
        
        // Cycle through authors: Abdullah, Ali, Sara, Abdullah, Ali, Sara...
        author: ['Abdullah', 'Ali', 'Sara'][i % 3],
        
        // Each post gets two different tags (cycling through 5 tags)
        tagIds: [(i % 5) + 1, ((i + 1) % 5) + 1],
        
        // Cycle through statuses: published, draft, published, archived, published
        status: (['published', 'draft', 'published', 'archived', 'published'] as const)[i % 5],
        
        // Unique image URL for each post from picsum.photos (starts at ID 21)
        featuredImage: `https://picsum.photos/id/${n + 20}/400/240`,
        
        // created_at: n * 2 days ago (spreads posts over time)
        created_at: new Date(Date.now() - n * 172800000).toISOString().split('T')[0],
        
        // updated: today (assumes all posts just created/modified)
        updated: new Date().toISOString().split('T')[0],
      };
    });
  }
}

/**
 * COMPONENT USAGE EXAMPLE:
 * 
 * @Component({...})
 * export class PostListComponent {
 *   // Inject service (Angular DI provides singleton instance)
 *   constructor(private postService: PostService) {}
 *   
 *   // Reactive usage (auto-updates UI when data changes)
 *   posts = this.postService.posts;  // Signal<Post[]>
 *   
 *   // Traditional method calls
 *   createPost() {
 *     const newPost = this.postService.create({
 *       title: 'My New Post',
 *       slug: 'my-new-post',
 *       excerpt: 'Post summary...',
 *       content: 'Full content...',
 *       author: 'John Doe',
 *       tagIds: [1, 2, 3],
 *       status: 'draft',
 *       featuredImage: 'https://example.com/image.jpg'
 *     });
 *     console.log('Created:', newPost);
 *   }
 *   
 *   updatePost(id: number) {
 *     this.postService.update(id, { 
 *       title: 'Updated Title',
 *       status: 'published' 
 *     });
 *   }
 *   
 *   deletePost(id: number) {
 *     this.postService.delete(id);
 *   }
 * }
 */

/**
 * PERFORMANCE OPTIMIZATION TIPS:
 * 
 * 1. For large datasets (>500 items), consider:
 *    - Using Map instead of array for O(1) lookups
 *    - Implementing pagination in the service
 *    - Adding debouncing for rapid updates
 * 
 * 2. For real-time apps:
 *    - Combine with WebSocket updates
 *    - Add optimistic updates with rollback
 * 
 * 3. For production:
 *    - Replace generateMock() with HTTP calls
 *    - Add error handling and loading states
 *    - Implement caching strategies
 *    - Add validation before state updates
 */