/**
 * UNION TYPE: User Role Definition
 * 
 * PURPOSE: Defines all possible user roles in the CMS
 * 
 * UNDER THE HOOD: Union types are a TypeScript compile-time construct
 * 
 * How TypeScript compiles this:
 * ```javascript
 * // Compiles to NO JavaScript code! (type-only)
 * // Only exists for type checking during compilation
 * ```
 * 
 * At runtime, values are just strings: 'admin', 'editor', or 'viewer'
 * 
 * ROLE HIERARCHY & PERMISSIONS:
 * - admin: Full system access, user management, settings
 * - editor: Create/edit content, manage media, moderate comments
 * - viewer: Read-only access, cannot modify anything
 * 
 * USAGE EXAMPLES:
 * ```typescript
 * let role: UserRole = 'admin';        // Valid
 * let role: UserRole = 'superuser';    // ❌ Type error
 * let role: UserRole = 'ADMIN';        // ❌ Type error (case sensitive)
 * ```
 */
export type UserRole = 'admin' | 'editor' | 'viewer';

/**
 * INTERFACE: Complete CMS User Entity
 * 
 * PURPOSE: Represents a full user record from the database/API
 * 
 * UNDER THE HOOD: TypeScript interfaces are also compile-time only
 * 
 * What TypeScript checks with this interface:
 * 1. Shape validation - Object must have ALL these properties
 * 2. Type validation - Each property must match specified type
 * 3. Excess property checking - No extra properties allowed in some contexts
 * 
 * MEMORY LAYOUT (runtime JavaScript object):
 * ```javascript
 * {
 *   id: 123,                    // 8 bytes (number)
 *   name: "John Doe",          // pointer to string (variable size)
 *   email: "john@example.com", // pointer to string
 *   role: "admin",             // pointer to string
 *   avatar: "https://...",     // pointer to string
 *   active: true,              // 1 byte (boolean)
 *   lastLogin: "2026-06-04",   // pointer to string
 *   created_at: "2026-01-01"   // pointer to string
 * }
 * ```
 * 
 * PROPERTY BREAKDOWN:
 * 
 * id: number
 * - Primary key from database
 * - Auto-incremented or UUID
 * - Never modified after creation
 * 
 * name: string
 * - User's display name
 * - Can be full name or username
 * - Used in UI for attribution
 * 
 * email: string
 * - Unique identifier for login
 * - Used for notifications
 * - Must be valid email format
 * 
 * role: UserRole
 * - Authorization level
 * - Determines permissions
 * - Union type ensures valid values
 * 
 * avatar: string
 * - URL to profile picture
 * - Can be gravatar or uploaded image
 * - Default avatar if empty
 * 
 * active: boolean
 * - Account status flag
 * - false = deactivated/disabled
 * - true = can login and use system
 * 
 * lastLogin: string
 * - ISO date string (YYYY-MM-DD)
 * - Tracks user activity
 * - Null/undefined for never logged in
 * 
 * created_at: string
 * - Account creation timestamp
 * - Immutable (never changes)
 * - Used for audit trails
 */
export interface CmsUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  active: boolean;
  lastLogin: string;
  created_at: string;
}

/**
 * UTILITY TYPE: User Input for Creation/Updates
 * 
 * PURPOSE: Defines what data clients can provide when creating/updating users
 * 
 * UNDER THE HOOD: Omit<T, K> is a mapped type
 * 
 * How Omit works internally (TypeScript source):
 * ```typescript
 * type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>;
 * 
 * // Excludes specified keys, keeps everything else
 * // In our case: Omit<CmsUser, 'id' | 'created_at' | 'lastLogin'>
 * 
 * // This expands to:
 * type UserInput = {
 *   name: string;
 *   email: string;
 *   role: UserRole;
 *   avatar: string;
 *   active: boolean;
 *   // id, created_at, lastLogin are removed
 * }
 * ```
 * 
 * WHY OMIT THESE FIELDS?
 * 
 * 1. id - Database generates (auto-increment/UUID)
 *    - Client shouldn't assign IDs
 *    - Prevents ID collisions
 *    - Security: Can't spoof existing user IDs
 * 
 * 2. created_at - Server timestamp
 *    - Should reflect actual creation time
 *    - Prevents client time manipulation
 *    - Audit trail integrity
 * 
 * 3. lastLogin - System tracked
 *    - Updated automatically on login
 *    - Client shouldn't fake login times
 *    - Security: Track actual user activity
 * 
 * & { lastLogin?: string } - INTERSECTION TYPE
 * 
 * WHY RE-ADD lastLogin as OPTIONAL?
 * 
 * This is a practical compromise for specific use cases:
 * 
 * 1. User Registration (no lastLogin yet)
 *    - New users haven't logged in
 *    - Field should be null/undefined initially
 *    - Server sets on first login
 * 
 * 2. Bulk Import (can specify lastLogin)
 *    - Migrating from old system
 *    - Need to preserve historical login data
 *    - Admin tools might set this
 * 
 * 3. Testing/Mock Data
 *    - Can provide realistic lastLogin dates
 *    - Not required for most operations
 * 
 * COMPLETE EXPANSION OF UserInput:
 * ```typescript
 * type UserInput = {
 *   // Required fields (from CmsUser)
 *   name: string;
 *   email: string;
 *   role: UserRole;
 *   avatar: string;
 *   active: boolean;
 *   
 *   // Optional field (added back)
 *   lastLogin?: string;
 *   
 *   // Excluded fields (not in type)
 *   // id - NOT ALLOWED
 *   // created_at - NOT ALLOWED
 * }
 * ```
 * 
 * TYPE SAFETY BENEFITS:
 * 
 * Example 1: Creating a new user (VALID)
 * ```typescript
 * const newUser: UserInput = {
 *   name: 'Jane Doe',
 *   email: 'jane@example.com',
 *   role: 'editor',
 *   avatar: 'https://example.com/avatar.jpg',
 *   active: true,
 *   lastLogin: undefined  // Optional - can omit entirely
 * };
 * ```
 * 
 * Example 2: Creating with id (INVALID - Type error)
 * ```typescript
 * const newUser: UserInput = {
 *   id: 999,  // ❌ Error: Object literal may only specify known properties
 *   name: 'Jane',
 *   // ...
 * };
 * ```
 * 
 * Example 3: Creating with created_at (INVALID)
 * ```typescript
 * const newUser: UserInput = {
 *   created_at: '2026-01-01',  // ❌ Error: Not in type
 *   // ...
 * };
 * ```
 * 
 * Example 4: Bulk import with lastLogin (VALID)
 * ```typescript
 * const importedUser: UserInput = {
 *   name: 'Existing User',
 *   email: 'existing@example.com',
 *   role: 'viewer',
 *   avatar: 'https://...',
 *   active: true,
 *   lastLogin: '2025-12-01'  // ✅ Allowed because optional
 * };
 * ```
 */
export type UserInput = Omit<CmsUser, 'id' | 'created_at' | 'lastLogin'> & {
  lastLogin?: string;
};

/**
 * ADVANCED TYPE UTILITIES FOR USERS (Bonus examples):
 */

/**
 * 1. Readonly User (cannot be modified)
 * ```typescript
 * type ReadonlyUser = Readonly<CmsUser>;
 * 
 * const user: ReadonlyUser = { ... };
 * user.name = 'New Name'; // ❌ Error: Cannot assign to readonly property
 * ```
 */

/**
 * 2. User Profile (public info, no sensitive data)
 * ```typescript
 * type UserProfile = Pick<CmsUser, 'id' | 'name' | 'avatar' | 'role'>;
 * 
 * // Results in:
 * // { id: number; name: string; avatar: string; role: UserRole; }
 * ```
 */

/**
 * 3. User Credentials (login only)
 * ```typescript
 * type UserCredentials = Pick<CmsUser, 'email'> & { password: string };
 * 
 * // Results in:
 * // { email: string; password: string; }
 * ```
 */

/**
 * 4. User Update (all fields optional except id)
 * ```typescript
 * type UserUpdate = Partial<Omit<CmsUser, 'id'>> & { id: number };
 * 
 * // Results in:
 * // { id: number; name?: string; email?: string; ... }
 * ```
 */

/**
 * 5. User Without Sensitive Data
 * ```typescript
 * type PublicUser = Omit<CmsUser, 'email' | 'lastLogin'>;
 * 
 * // Results in:
 * // { id: number; name: string; role: UserRole; avatar: string; active: boolean; created_at: string; }
 * ```
 */

/**
 * PRACTICAL USAGE IN SERVICE:
 * 
 * ```typescript
 * @Injectable({ providedIn: 'root' })
 * export class UserService {
 *   private users = signal<CmsUser[]>([]);
 *   
 *   // Create user - uses UserInput type
 *   createUser(input: UserInput): CmsUser {
 *     const newUser: CmsUser = {
 *       id: this.generateId(),
 *       created_at: new Date().toISOString().split('T')[0],
 *       lastLogin: input.lastLogin || '',  // Default to empty string
 *       ...input
 *     };
 *     this.users.update(list => [...list, newUser]);
 *     return newUser;
 *   }
 *   
 *   // Update user - can use Partial<UserInput>
 *   updateUser(id: number, updates: Partial<UserInput>): void {
 *     this.users.update(list =>
 *       list.map(user =>
 *         user.id === id ? { ...user, ...updates } : user
 *       )
 *     );
 *   }
 *   
 *   // Bulk import - array of UserInput
 *   importUsers(users: UserInput[]): CmsUser[] {
 *     return users.map(user => this.createUser(user));
 *   }
 * }
 * ```
 */

/**
 * FORM VALIDATION EXAMPLE:
 * 
 * ```typescript
 * @Component({...})
 * export class UserFormComponent {
 *   userForm = new FormGroup({
 *     name: new FormControl('', [Validators.required]),
 *     email: new FormControl('', [Validators.required, Validators.email]),
 *     role: new FormControl<UserRole>('viewer', [Validators.required]),
 *     avatar: new FormControl('', [Validators.required]),
 *     active: new FormControl(true),
 *     lastLogin: new FormControl('')  // Optional field
 *   });
 *   
 *   onSubmit() {
 *     if (this.userForm.valid) {
 *       // TypeScript ensures form value matches UserInput
 *       const userData: UserInput = this.userForm.value as UserInput;
 *       this.userService.createUser(userData);
 *     }
 *   }
 * }
 * ```
 */

/**
 * TYPE GUARDS FOR RUNTIME CHECKING:
 * 
 * ```typescript
 * function isUserRole(value: any): value is UserRole {
 *   return ['admin', 'editor', 'viewer'].includes(value);
 * }
 * 
 * function isCmsUser(obj: any): obj is CmsUser {
 *   return obj &&
 *     typeof obj.id === 'number' &&
 *     typeof obj.name === 'string' &&
 *     typeof obj.email === 'string' &&
 *     isUserRole(obj.role) &&
 *     typeof obj.avatar === 'string' &&
 *     typeof obj.active === 'boolean' &&
 *     typeof obj.lastLogin === 'string' &&
 *     typeof obj.created_at === 'string';
 * }
 * ```
 */

/**
 * UNDER THE HOOD - TYPE ERASURE:
 * 
 * All TypeScript types are removed during compilation:
 * 
 * TypeScript Source:
 * ```typescript
 * export type UserRole = 'admin' | 'editor' | 'viewer';
 * export interface CmsUser { ... }
 * export type UserInput = Omit<CmsUser, 'id' | 'created_at' | 'lastLogin'> & { lastLogin?: string; };
 * ```
 * 
 * Compiled JavaScript (ES2020):
 * ```javascript
 * // NO CODE GENERATED FOR TYPES!
 * // Only the actual runtime values remain
 * ```
 * 
 * This is why you need runtime validation (like the type guards above)
 * for data coming from untrusted sources (APIs, forms, localStorage).
 */

/**
 * PERFORMANCE CONSIDERATIONS:
 * 
 * 1. Type-only constructs have ZERO runtime cost
 * 2. Omit, Pick, Partial are compile-time transformations
 * 3. No impact on bundle size
 * 4. No impact on execution speed
 * 5. Only provide better developer experience and safety
 */

/**
 * BEST PRACTICES WITH THESE TYPES:
 * 
 * 1. ALWAYS use UserInput for creating/updating users
 * 2. NEVER allow clients to set id, created_at manually
 * 3. Use Partial<UserInput> for partial updates
 * 4. Use Readonly<CmsUser> when passing to components that shouldn't modify
 * 5. Use Pick for creating view models (e.g., UserListItem)
 * 6. Validate runtime data matches these types (defensive programming)
 * 7. Keep interfaces in sync with backend API contracts
 */

/**
 * COMMON PITFALLS TO AVOID:
 * 
 * 1. ❌ Using CmsUser directly for form data
 *    ✅ Use UserInput instead
 * 
 * 2. ❌ Assuming type guarantees runtime safety
 *    ✅ Add runtime validation for external data
 * 
 * 3. ❌ Modifying the original type for special cases
 *    ✅ Create derived types using Pick/Omit/Partial
 * 
 * 4. ❌ Using 'any' to bypass type checking
 *    ✅ Fix the type definitions properly
 * 
 * 5. ❌ Forgetting that lastLogin is optional in UserInput
 *    ✅ Handle undefined case explicitly
 */