# MENUCRAFT - PROJECT DOCUMENTATION (CONTINUED)
## Chapters 4-10

---

# CHAPTER 4: DATABASE DESIGN

## 4.1 INTRODUCTION

The database is the backbone of the MenuCraft system, storing all critical data including user information, restaurant details, menus, orders, and transactions. We use **PostgreSQL** as our relational database management system, hosted on Supabase, which provides additional features like Row Level Security (RLS), real-time subscriptions, and automatic API generation.

### Database Design Principles:

1. **Normalization**: Database is normalized to 3NF to reduce redundancy
2. **Referential Integrity**: Foreign key constraints ensure data consistency
3. **Security**: Row Level Security (RLS) policies restrict data access
4. **Performance**: Indexes on frequently queried columns
5. **Scalability**: Designed to handle millions of records
6. **Auditability**: Created_at and updated_at timestamps on all tables

## 4.2 DATASET OVERVIEW

### Data Categories:

1. **User Data**:
   - User accounts and authentication
   - User profiles and preferences
   - User addresses
   - User roles and permissions

2. **Restaurant Data**:
   - Restaurant profiles
   - Operating hours
   - Location and contact information
   - Restaurant images

3. **Menu Data**:
   - Menu categories
   - Menu items with descriptions
   - Pricing and variants
   - Item images
   - Dietary information

4. **Order Data**:
   - Order headers
   - Order line items
   - Order status history
   - Payment information

5. **System Data**:
   - Offers and promotions
   - Configuration settings
   - Audit logs

### Data Volume Estimates (Year 1):

- **Users**: 10,000 - 50,000
- **Restaurants**: 100 - 500
- **Menu Items**: 10,000 - 50,000
- **Orders**: 100,000 - 500,000
- **Order Items**: 300,000 - 1,500,000
- **Images**: 20,000 - 100,000

## 4.3 DATASET STRUCTURE

### Primary Tables:

| Table Name | Purpose | Estimated Rows | Growth Rate |
|------------|---------|----------------|-------------|
| users | User accounts | 50,000 | 1,000/month |
| restaurants | Restaurant profiles | 500 | 20/month |
| menu_categories | Menu categories | 2,000 | 50/month |
| menu_items | Menu items | 50,000 | 500/month |
| orders | Order headers | 500,000 | 10,000/month |
| order_items | Order line items | 1,500,000 | 30,000/month |
| addresses | User addresses | 75,000 | 1,500/month |
| offers | Promotional offers | 1,000 | 50/month |

## 4.4 DATABASE TABLES

### Table 1: users

**Purpose**: Store user account information and authentication data

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique user identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email address |
| password_hash | VARCHAR(255) | NOT NULL | Hashed password |
| full_name | VARCHAR(100) | NOT NULL | User's full name |
| phone | VARCHAR(15) | | Phone number |
| user_type | VARCHAR(20) | NOT NULL | 'customer', 'restaurant_owner', 'admin' |
| avatar_url | TEXT | | Profile picture URL |
| is_active | BOOLEAN | DEFAULT TRUE | Account status |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- UNIQUE INDEX on `email`
- INDEX on `user_type`

**RLS Policy**:
```sql
-- Users can read their own data
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);
```

---

### Table 2: restaurants

**Purpose**: Store restaurant information and profiles

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique restaurant identifier |
| owner_id | UUID | FOREIGN KEY (users.id) | Restaurant owner |
| name | VARCHAR(200) | NOT NULL | Restaurant name |
| description | TEXT | | Restaurant description |
| cuisine_type | VARCHAR(100) | | Type of cuisine |
| image_url | TEXT | | Restaurant image |
| address | TEXT | NOT NULL | Full address |
| city | VARCHAR(100) | NOT NULL | City |
| pincode | VARCHAR(10) | NOT NULL | Postal code |
| latitude | DECIMAL(10,8) | | GPS latitude |
| longitude | DECIMAL(11,8) | | GPS longitude |
| phone | VARCHAR(15) | NOT NULL | Contact number |
| email | VARCHAR(255) | | Contact email |
| opening_time | TIME | | Opening time |
| closing_time | TIME | | Closing time |
| is_active | BOOLEAN | DEFAULT TRUE | Restaurant status |
| rating | DECIMAL(3,2) | DEFAULT 0 | Average rating |
| total_orders | INTEGER | DEFAULT 0 | Total orders count |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- INDEX on `owner_id`
- INDEX on `city`, `pincode`
- INDEX on `is_active`
- SPATIAL INDEX on `latitude`, `longitude`

**RLS Policy**:
```sql
-- Anyone can view active restaurants
CREATE POLICY "Anyone can view active restaurants"
ON restaurants FOR SELECT
USING (is_active = true);

-- Owners can update their restaurants
CREATE POLICY "Owners can update own restaurant"
ON restaurants FOR UPDATE
USING (auth.uid() = owner_id);
```

---

### Table 3: menu_categories

**Purpose**: Organize menu items into categories

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique category identifier |
| restaurant_id | UUID | FOREIGN KEY (restaurants.id) | Parent restaurant |
| name | VARCHAR(100) | NOT NULL | Category name |
| description | TEXT | | Category description |
| display_order | INTEGER | DEFAULT 0 | Sort order |
| is_active | BOOLEAN | DEFAULT TRUE | Category status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- INDEX on `restaurant_id`, `display_order`

---

### Table 4: menu_items

**Purpose**: Store menu item details

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique item identifier |
| restaurant_id | UUID | FOREIGN KEY (restaurants.id) | Parent restaurant |
| category_id | UUID | FOREIGN KEY (menu_categories.id) | Parent category |
| name | VARCHAR(200) | NOT NULL | Item name |
| description | TEXT | | Item description |
| price | DECIMAL(10,2) | NOT NULL | Item price |
| image_url | TEXT | | Item image |
| is_veg | BOOLEAN | DEFAULT TRUE | Vegetarian flag |
| is_available | BOOLEAN | DEFAULT TRUE | Availability status |
| preparation_time | INTEGER | | Prep time in minutes |
| calories | INTEGER | | Calorie count |
| spice_level | INTEGER | | Spice level (1-5) |
| display_order | INTEGER | DEFAULT 0 | Sort order |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- INDEX on `restaurant_id`, `category_id`
- INDEX on `is_available`

**RLS Policy**:
```sql
-- Anyone can view available items
CREATE POLICY "Anyone can view available items"
ON menu_items FOR SELECT
USING (is_available = true);

-- Restaurant owners can manage their items
CREATE POLICY "Owners can manage own items"
ON menu_items FOR ALL
USING (
  restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_id = auth.uid()
  )
);
```

---

### Table 5: addresses

**Purpose**: Store user delivery addresses

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique address identifier |
| user_id | UUID | FOREIGN KEY (users.id) | Address owner |
| address_line1 | VARCHAR(255) | NOT NULL | Address line 1 |
| address_line2 | VARCHAR(255) | | Address line 2 |
| landmark | VARCHAR(100) | | Nearby landmark |
| city | VARCHAR(100) | NOT NULL | City |
| state | VARCHAR(100) | NOT NULL | State |
| pincode | VARCHAR(10) | NOT NULL | Postal code |
| latitude | DECIMAL(10,8) | | GPS latitude |
| longitude | DECIMAL(11,8) | | GPS longitude |
| is_default | BOOLEAN | DEFAULT FALSE | Default address flag |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- INDEX on `user_id`

---

### Table 6: orders

**Purpose**: Store order header information

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique order identifier |
| user_id | UUID | FOREIGN KEY (users.id) | Customer |
| restaurant_id | UUID | FOREIGN KEY (restaurants.id) | Restaurant |
| order_mode | VARCHAR(20) | NOT NULL | 'dine-in' or 'delivery' |
| order_number | VARCHAR(20) | UNIQUE | Human-readable order number |
| status | VARCHAR(20) | NOT NULL | Order status |
| subtotal | DECIMAL(10,2) | NOT NULL | Items total |
| delivery_charge | DECIMAL(10,2) | DEFAULT 0 | Delivery charge |
| gst_amount | DECIMAL(10,2) | DEFAULT 0 | GST amount |
| total_amount | DECIMAL(10,2) | NOT NULL | Final total |
| payment_method | VARCHAR(20) | NOT NULL | Payment method |
| payment_status | VARCHAR(20) | DEFAULT 'pending' | Payment status |
| transaction_id | VARCHAR(100) | | Payment transaction ID |
| delivery_address | TEXT | | Delivery address (JSON) |
| table_number | VARCHAR(10) | | Table number (dine-in) |
| customer_phone | VARCHAR(15) | NOT NULL | Contact number |
| special_instructions | TEXT | | Customer notes |
| estimated_time | INTEGER | | Estimated prep time |
| accepted_at | TIMESTAMP | | Order acceptance time |
| ready_at | TIMESTAMP | | Order ready time |
| completed_at | TIMESTAMP | | Order completion time |
| cancelled_at | TIMESTAMP | | Cancellation time |
| cancellation_reason | TEXT | | Cancellation reason |
| created_at | TIMESTAMP | DEFAULT NOW() | Order creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- UNIQUE INDEX on `order_number`
- INDEX on `user_id`, `restaurant_id`
- INDEX on `status`, `created_at`
- INDEX on `order_mode`

**Status Values**:
- `pending` - Order placed, awaiting restaurant acceptance
- `accepted` - Restaurant accepted the order
- `preparing` - Order is being prepared
- `ready` - Order is ready for pickup/delivery
- `completed` - Order delivered/picked up
- `cancelled` - Order cancelled

**RLS Policy**:
```sql
-- Users can view their own orders
CREATE POLICY "Users can view own orders"
ON orders FOR SELECT
USING (auth.uid() = user_id);

-- Restaurant owners can view their orders
CREATE POLICY "Owners can view restaurant orders"
ON orders FOR SELECT
USING (
  restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_id = auth.uid()
  )
);

-- Restaurant owners can update order status
CREATE POLICY "Owners can update order status"
ON orders FOR UPDATE
USING (
  restaurant_id IN (
    SELECT id FROM restaurants WHERE owner_id = auth.uid()
  )
);
```

---

### Table 7: order_items

**Purpose**: Store individual items in an order

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique order item identifier |
| order_id | UUID | FOREIGN KEY (orders.id) | Parent order |
| menu_item_id | UUID | FOREIGN KEY (menu_items.id) | Menu item |
| item_name | VARCHAR(200) | NOT NULL | Item name (snapshot) |
| item_price | DECIMAL(10,2) | NOT NULL | Item price (snapshot) |
| quantity | INTEGER | NOT NULL | Quantity ordered |
| subtotal | DECIMAL(10,2) | NOT NULL | Line total |
| special_instructions | TEXT | | Item-specific notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes**:
- PRIMARY KEY on `id`
- INDEX on `order_id`
- INDEX on `menu_item_id`

**Note**: We store `item_name` and `item_price` as snapshots to preserve order history even if menu items are updated or deleted later.

---

### Table 8: offers

**Purpose**: Store promotional offers and discounts

| Column Name | Data Type | Constraints | Description |
|-------------|-----------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique offer identifier |
| restaurant_id | UUID | FOREIGN KEY (restaurants.id) | Restaurant (NULL for platform-wide) |
| title | VARCHAR(200) | NOT NULL | Offer title |
| description | TEXT | | Offer description |
| offer_code | VARCHAR(50) | UNIQUE | Promo code |
| discount_type | VARCHAR(20) | NOT NULL | 'percentage' or 'fixed' |
| discount_value | DECIMAL(10,2) | NOT NULL | Discount amount |
| min_order_value | DECIMAL(10,2) | DEFAULT 0 | Minimum order value |
| max_discount | DECIMAL(10,2) | | Maximum discount cap |
| valid_from | TIMESTAMP | NOT NULL | Start date |
| valid_until | TIMESTAMP | NOT NULL | End date |
| usage_limit | INTEGER | | Total usage limit |
| usage_count | INTEGER | DEFAULT 0 | Current usage count |
| is_active | BOOLEAN | DEFAULT TRUE | Offer status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes**:
- PRIMARY KEY on `id`
- UNIQUE INDEX on `offer_code`
- INDEX on `restaurant_id`, `is_active`

---

## 4.5 ER DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                    ENTITY RELATIONSHIP DIAGRAM                   │
└─────────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │    users     │
                    ├──────────────┤
                    │ id (PK)      │
                    │ email        │
                    │ full_name    │
                    │ phone        │
                    │ user_type    │
                    └──────┬───────┘
                           │
                           │ 1
                           │
              ┌────────────┼────────────┐
              │            │            │
              │ 1          │ 1          │ 1
              │            │            │
    ┌─────────▼──────┐    │    ┌───────▼────────┐
    │  restaurants   │    │    │   addresses    │
    ├────────────────┤    │    ├────────────────┤
    │ id (PK)        │    │    │ id (PK)        │
    │ owner_id (FK)  │    │    │ user_id (FK)   │
    │ name           │    │    │ address_line1  │
    │ address        │    │    │ city           │
    │ phone          │    │    │ pincode        │
    └────────┬───────┘    │    └────────────────┘
             │            │
             │ 1          │ 1
             │            │
             │            │
    ┌────────▼────────┐  │
    │ menu_categories │  │
    ├─────────────────┤  │
    │ id (PK)         │  │
    │ restaurant_id   │  │
    │ name            │  │
    └────────┬────────┘  │
             │           │
             │ 1         │
             │           │
             │ *         │
    ┌────────▼────────┐  │
    │   menu_items    │  │
    ├─────────────────┤  │
    │ id (PK)         │  │
    │ restaurant_id   │  │
    │ category_id     │  │
    │ name            │  │
    │ price           │  │
    │ is_veg          │  │
    └────────┬────────┘  │
             │           │
             │ *         │
             │           │
             │           │ *
    ┌────────▼───────────▼──┐
    │      orders           │
    ├───────────────────────┤
    │ id (PK)               │
    │ user_id (FK)          │
    │ restaurant_id (FK)    │
    │ order_mode            │
    │ status                │
    │ total_amount          │
    │ delivery_charge       │
    │ table_number          │
    └────────┬──────────────┘
             │
             │ 1
             │
             │ *
    ┌────────▼──────────┐
    │   order_items     │
    ├───────────────────┤
    │ id (PK)           │
    │ order_id (FK)     │
    │ menu_item_id (FK) │
    │ quantity          │
    │ subtotal          │
    └───────────────────┘


    ┌──────────────┐
    │    offers    │
    ├──────────────┤
    │ id (PK)      │
    │ restaurant_id│ (FK, nullable)
    │ offer_code   │
    │ discount     │
    └──────────────┘
```

### Relationships:

1. **users → restaurants**: One-to-Many
   - One user (restaurant owner) can own multiple restaurants
   
2. **users → addresses**: One-to-Many
   - One user can have multiple delivery addresses
   
3. **users → orders**: One-to-Many
   - One user can place multiple orders
   
4. **restaurants → menu_categories**: One-to-Many
   - One restaurant can have multiple menu categories
   
5. **restaurants → menu_items**: One-to-Many
   - One restaurant can have multiple menu items
   
6. **menu_categories → menu_items**: One-to-Many
   - One category can contain multiple menu items
   
7. **restaurants → orders**: One-to-Many
   - One restaurant can receive multiple orders
   
8. **orders → order_items**: One-to-Many
   - One order can contain multiple items
   
9. **menu_items → order_items**: One-to-Many
   - One menu item can appear in multiple orders
   
10. **restaurants → offers**: One-to-Many
    - One restaurant can create multiple offers

## 4.6 CONCLUSION

The database design for MenuCraft is comprehensive, normalized, and scalable. Key highlights:

1. **Normalization**: All tables are in 3NF, reducing data redundancy
2. **Referential Integrity**: Foreign key constraints ensure data consistency
3. **Security**: Row Level Security policies protect sensitive data
4. **Performance**: Strategic indexes on frequently queried columns
5. **Auditability**: Timestamps track data changes
6. **Flexibility**: Design accommodates future enhancements

The database schema supports all functional requirements while maintaining data integrity and security. The use of Supabase provides additional benefits like automatic API generation, real-time subscriptions, and managed backups.

---

# CHAPTER 5: DETAIL DESIGN

## 5.1 INTRODUCTION

This chapter provides a detailed design of the MenuCraft system, breaking down each module into components, functions, and data flows. We'll explore the internal workings of key features and their implementation details.

## 5.2 SYSTEM OVERVIEW

MenuCraft consists of two main applications:

### 5.2.1 Customer Mobile Application

**Technology Stack**:
- **Framework**: React Native 0.81.5
- **Runtime**: Expo SDK 54
- **Routing**: Expo Router (file-based)
- **Styling**: NativeWind (Tailwind for RN)
- **State**: Zustand
- **Backend**: Supabase Client

**Key Modules**:
1. Authentication Module
2. Restaurant Discovery Module
3. Menu Browsing Module
4. Cart Management Module
5. Order Placement Module
6. QR Scanner Module
7. Location Services Module

### 5.2.2 Restaurant Admin Dashboard

**Technology Stack**:
- **Framework**: React 19
- **Build Tool**: Vite 6
- **Routing**: React Router DOM 7
- **Styling**: Tailwind CSS 3
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Backend**: Supabase Client

**Key Modules**:
1. Authentication Module
2. Restaurant Management Module
3. Menu Management Module
4. Order Processing Module
5. QR Code Generation Module
6. Analytics Module

## 5.3 MODULE-WISE DETAILED DESIGN

### MODULE 1: AUTHENTICATION

#### Components:

**1. Login Screen** (`app/auth/login.tsx`)
```typescript
interface LoginScreenProps {}

interface LoginState {
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
}

Functions:
- handleEmailChange(email: string): void
- handlePasswordChange(password: string): void
- handleLogin(): Promise<void>
- handleGoogleLogin(): Promise<void>
- navigateToSignup(): void

Flow:
1. User enters email and password
2. Validate inputs (email format, password length)
3. Call Supabase auth.signInWithPassword()
4. On success: Store session, navigate to home
5. On error: Display error message
```

**2. Signup Screen** (`app/auth/signup.tsx`)
```typescript
interface SignupState {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone: string;
  loading: boolean;
  error: string | null;
}

Functions:
- handleSignup(): Promise<void>
- validateInputs(): boolean
- createUserProfile(): Promise<void>

Flow:
1. User enters registration details
2. Validate inputs (email, password match, phone)
3. Call Supabase auth.signUp()
4. Create user profile in users table
5. Send verification email
6. Navigate to login
```

**3. Auth Hook** (`hooks/useAuth.ts`)
```typescript
interface AuthHook {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email, password) => Promise<void>;
  signUp: (data) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

Implementation:
- Listen to Supabase auth state changes
- Store user and session in state
- Provide auth methods
- Handle session refresh
```

---

### MODULE 2: CART MANAGEMENT

#### Cart Store Design (`store/cartStore.ts`)

```typescript
// Types
interface MenuItem {
  id: string;
  name: string;
  price: number;
  image_url: string;
  is_veg: boolean;
}

interface Restaurant {
  id: string;
  name: string;
  image_url: string;
}

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  restaurant: Restaurant;
  category: MenuCategory;
}

interface RestaurantCart {
  restaurant: Restaurant;
  items: CartItem[];
  deliveryCharge: number;
}

interface CartStore {
  // State
  orderMode: 'dine-in' | 'delivery';
  restaurantCarts: RestaurantCart[];
  
  // Actions
  setOrderMode: (mode: OrderMode) => void;
  addItem: (item, restaurant, category) => Promise<boolean>;
  removeItem: (itemId, restaurantId) => void;
  updateQuantity: (itemId, restaurantId, quantity) => void;
  clearCart: () => void;
  clearRestaurantCart: (restaurantId) => void;
  
  // Getters
  getTotal: () => number;
  getItemCount: () => number;
  getRestaurantCount: () => number;
  getTotalDeliveryCharges: () => number;
  getGrandTotal: () => number;
  
  // Persistence
  loadCart: () => Promise<void>;
}

// Implementation Details

const BASE_DELIVERY_CHARGE = 40;
const ADDITIONAL_RESTAURANT_CHARGE = 30;

// Add Item Logic
addItem: async (menuItem, restaurant, category) => {
  const { orderMode, restaurantCarts } = get();
  const carts = restaurantCarts || [];
  
  // Find existing restaurant cart
  const existingIndex = carts.findIndex(
    rc => rc.restaurant.id === restaurant.id
  );
  
  // Dine-in restriction: single restaurant only
  if (orderMode === 'dine-in' && carts.length > 0 && existingIndex === -1) {
    return false; // Cannot add from different restaurant
  }
  
  let newCarts = [...carts];
  
  if (existingIndex >= 0) {
    // Update existing restaurant cart
    const cart = newCarts[existingIndex];
    const items = cart.items || [];
    const existingItem = items.find(i => i.menuItem.id === menuItem.id);
    
    if (existingItem) {
      // Increment quantity
      cart.items = items.map(i =>
        i.menuItem.id === menuItem.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
      );
    } else {
      // Add new item
      cart.items = [...items, { menuItem, quantity: 1, restaurant, category }];
    }
  } else {
    // Create new restaurant cart
    newCarts.push({
      restaurant,
      items: [{ menuItem, quantity: 1, restaurant, category }],
      deliveryCharge: BASE_DELIVERY_CHARGE
    });
  }
  
  set({ restaurantCarts: newCarts });
  await AsyncStorage.setItem('cart', JSON.stringify(newCarts));
  return true;
}

// Delivery Charge Calculation
getTotalDeliveryCharges: () => {
  const { orderMode, restaurantCarts } = get();
  if (orderMode === 'dine-in') return 0;
  
  const count = (restaurantCarts || []).length;
  if (count === 0) return 0;
  if (count === 1) return BASE_DELIVERY_CHARGE;
  
  // Formula: 40 + (n-1) * 30
  return BASE_DELIVERY_CHARGE + (count - 1) * ADDITIONAL_RESTAURANT_CHARGE;
}

// Grand Total Calculation
getGrandTotal: () => {
  return get().getTotal() + get().getTotalDeliveryCharges();
}
```

#### Cart Screen (`app/(tabs)/cart.tsx`)

```typescript
Components:
1. Header with mode toggle
2. Restaurant cart cards (grouped by restaurant)
3. Delivery charge breakdown
4. Bill summary footer
5. Checkout button

Functions:
- handleModeToggle(): void
- handleQuantityUpdate(itemId, restaurantId, newQty): void
- handleRemoveItem(itemId, restaurantId): void
- handleClearRestaurant(restaurantId): void
- handleCheckout(): void

UI Flow:
1. Display grouped restaurant carts
2. Show item details with quantity controls
3. Display delivery charges (if delivery mode)
4. Show total breakdown
5. Navigate to checkout on button click
```

---

### MODULE 3: ORDER PLACEMENT

#### Checkout Screen (`app/address/checkout.tsx`)

```typescript
interface CheckoutState {
  address: string;
  phone: string;
  tableNumber: string;
  notes: string;
  paymentMethod: 'cash' | 'online';
  loading: boolean;
}

Functions:
- validateInputs(): boolean
- calculateProportionalCharges(): void
- handlePlaceOrder(): Promise<void>

Order Creation Logic:
1. Validate required fields
2. For each restaurant in cart:
   a. Calculate subtotal for restaurant items
   b. Calculate proportional delivery charge
   c. Calculate GST (5%)
   d. Create order record
   e. Create order_items records
3. Clear cart
4. Show confirmation
5. Navigate to order tracking

Proportional Delivery Charge Formula:
restaurantCharge = (restaurantSubtotal / cartTotal) * totalDeliveryCharge

Example:
Cart Total: ₹500
Total Delivery: ₹70 (2 restaurants)
Restaurant A Subtotal: ₹300
Restaurant B Subtotal: ₹200

Restaurant A Charge: (300/500) * 70 = ₹42
Restaurant B Charge: (200/500) * 70 = ₹28
```

---

### MODULE 4: QR CODE SYSTEM

#### QR Scanner (`app/qr-scanner.tsx`)

```typescript
Components:
- Camera view
- Scanning frame overlay
- Instructions text
- Permission handler

Functions:
- requestCameraPermission(): Promise<boolean>
- handleBarCodeScanned(data): void
- parseQRData(data): { restaurantId, tableNumber }
- navigateToRestaurant(restaurantId, tableNumber): void

QR Data Formats Supported:

1. URL Format:
   menucraft://restaurant/{restaurantId}?table={tableNumber}
   
2. JSON Format:
   {
     "restaurantId": "uuid",
     "tableNumber": "T5"
   }

Flow:
1. Request camera permission
2. Show camera view
3. Scan QR code
4. Parse data (URL or JSON)
5. Extract restaurant ID and table number
6. Set order mode to 'dine-in'
7. Navigate to restaurant page
8. Pre-fill table number
```

#### QR Generator (`src/pages/QRCodes.tsx`)

```typescript
Components:
- Restaurant selector
- Table number input
- QR preview
- Download button
- Print button
- Bulk generation form

Functions:
- generateQRData(restaurantId, tableNumber): string
- downloadQR(restaurantId, tableNumber): void
- printQR(restaurantId, tableNumber): void
- bulkGenerate(restaurantId, startTable, endTable): void

QR Generation:
1. Select restaurant
2. Enter table number
3. Generate QR data (JSON or URL)
4. Render QR code using qrcode.react
5. Convert to PNG using canvas
6. Download or print

Bulk Generation:
1. Enter table range (e.g., 1-20)
2. Generate QR codes for all tables
3. Create printable PDF with all QR codes
4. Download PDF
```

---

### MODULE 5: ORDER PROCESSING

#### Order Reception (Admin Dashboard)

```typescript
// Real-time Order Subscription
useEffect(() => {
  const subscription = supabase
    .channel('orders')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'orders',
        filter: `restaurant_id=eq.${restaurantId}`
      },
      (payload) => {
        // New order received
        playNotificationSound();
        showOrderNotification(payload.new);
        fetchOrders(); // Refresh order list
      }
    )
    .subscribe();
    
  return () => {
    subscription.unsubscribe();
  };
}, [restaurantId]);

// Order Status Update
const updateOrderStatus = async (orderId, newStatus) => {
  const updates = {
    status: newStatus,
    updated_at: new Date().toISOString()
  };
  
  // Add timestamp for specific statuses
  if (newStatus === 'accepted') {
    updates.accepted_at = new Date().toISOString();
  } else if (newStatus === 'ready') {
    updates.ready_at = new Date().toISOString();
  } else if (newStatus === 'completed') {
    updates.completed_at = new Date().toISOString();
  }
  
  const { error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', orderId);
    
  if (error) throw error;
};

// Order Status Flow
pending → accepted → preparing → ready → completed
                ↓
            cancelled
```

---

## 5.4 STRUCTURE CHART

```
┌─────────────────────────────────────────────────────────────┐
│                    MENUCRAFT SYSTEM                          │
└─────────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┴─────────────────┐
        │                                   │
┌───────▼────────┐                 ┌────────▼────────┐
│  Mobile App    │                 │ Admin Dashboard │
└───────┬────────┘                 └────────┬────────┘
        │                                   │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Authentication Module           │       │
│  - Login                         │       │
│  - Signup                        │       │
│  - Google OAuth                  │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Mode Selection Module           │       │
│  - Dine-in / Delivery Choice     │       │
│  - QR Scanner Option             │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Restaurant Discovery Module     │       │
│  - List Restaurants              │       │
│  - Search & Filter               │       │
│  - View Details                  │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Menu Browsing Module            │       │
│  - View Categories               │       │
│  - View Items                    │       │
│  - Item Details                  │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Cart Management Module          │       │
│  - Add/Remove Items              │       │
│  - Update Quantities             │       │
│  - Calculate Totals              │       │
│  - Delivery Charges              │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Checkout Module                 │       │
│  - Address Selection             │       │
│  - Payment Method                │       │
│  - Place Order                   │       │
└──────────────────────────────────┘       │
        │                                   │
┌───────▼──────────────────────────┐       │
│  Order Tracking Module           │       │
│  - View Order Status             │       │
│  - Real-time Updates             │       │
│  - Order History                 │       │
└──────────────────────────────────┘       │
                                            │
                                   ┌────────▼──────────────────────┐
                                   │ Restaurant Management Module  │
                                   │ - Profile Management          │
                                   │ - Settings                    │
                                   └───────────────────────────────┘
                                            │
                                   ┌────────▼──────────────────────┐
                                   │ Menu Management Module        │
                                   │ - Add/Edit Categories         │
                                   │ - Add/Edit Items              │
                                   │ - Upload Images               │
                                   └───────────────────────────────┘
                                            │
                                   ┌────────▼──────────────────────┐
                                   │ Order Processing Module       │
                                   │ - Receive Orders              │
                                   │ - Update Status               │
                                   │ - View Order Details          │
                                   └───────────────────────────────┘
                                            │
                                   ┌────────▼──────────────────────┐
                                   │ QR Code Generator Module      │
                                   │ - Generate QR                 │
                                   │ - Download                    │
                                   │ - Print                       │
                                   │ - Bulk Generation             │
                                   └───────────────────────────────┘
                                            │
                                   ┌────────▼──────────────────────┐
                                   │ Analytics Module              │
                                   │ - Sales Reports               │
                                   │ - Popular Items               │
                                   │ - Order Trends                │
                                   └───────────────────────────────┘
```

## 5.5 CONCLUSION

The detailed design presented in this chapter provides a comprehensive blueprint for implementing the MenuCraft system. Key design decisions include:

1. **Modular Architecture**: Each module is independent and reusable
2. **State Management**: Zustand for predictable state updates
3. **Real-time Communication**: Supabase subscriptions for instant updates
4. **Security**: Row Level Security at database level
5. **Performance**: Optimized queries and caching strategies
6. **User Experience**: Intuitive flows and error handling

The design is flexible and scalable, allowing for future enhancements while maintaining code quality and maintainability.

---

*[Documentation continues in next file...]*
