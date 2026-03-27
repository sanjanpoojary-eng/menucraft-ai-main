# MenuCraft - Multi-Restaurant Cart Implementation

## ✅ **COMPLETED FEATURES**

### **1. Enhanced Cart System**
- ✅ **Multi-Restaurant Support**: Users can add items from multiple restaurants
- ✅ **Order Modes**: Dine-In and Delivery modes
- ✅ **Smart Delivery Charges**:
  - 1 restaurant: ₹40
  - 2 restaurants: ₹70 (₹40 + ₹30)
  - 3+ restaurants: ₹40 + ₹30 per additional restaurant
- ✅ **Dine-In Restrictions**: Only allows 1 restaurant in dine-in mode
- ✅ **Restaurant Grouping**: Items grouped by restaurant in cart

### **2. Cart Screen UI** (`app/(tabs)/cart.tsx`)
- ✅ **Mode Toggle**: Switch between Dine-In and Delivery
- ✅ **Restaurant Sections**: Each restaurant shown separately
- ✅ **Clear Restaurant**: Remove all items from specific restaurant
- ✅ **Delivery Charges Breakdown**: Shows calculation clearly
- ✅ **Bill Summary**:
  - Item Total
  - Delivery Charges (per restaurant count)
  - GST (5%)
  - Grand Total
- ✅ **Visual Warnings**: Alert when multiple restaurants selected

### **3. Cart Store** (`store/cartStore.ts`)
New functions:
- `setOrderMode(mode)` - Switch between dine-in/delivery
- `addItem()` - Returns boolean (false if dine-in + different restaurant)
- `clearRestaurantCart(id)` - Remove specific restaurant
- `getRestaurantCount()` - Number of restaurants
- `getTotalDeliveryCharges()` - Calculated delivery fees
- `getGrandTotal()` - Total including delivery

### **4. Restaurant Detail Page**
- ✅ **Smart Add to Cart**: Shows alert if adding from different restaurant in dine-in mode
- ✅ **Async handling**: Properly handles cart store responses

### **5. Database Schema**
- ✅ `order_mode` column (dine-in | delivery)
- ✅ `delivery_charge` column
- ✅ `table_number` column

---

## 🎨 **UI/UX Features**

### **Cart Screen**
1. **Header**:
   - Cart title
   - Mode toggle button (🍽️ DINE-IN / 🛵 DELIVERY)
   - Warning banner for multiple restaurants

2. **Restaurant Sections**:
   - Restaurant name
   - Item count and subtotal
   - "Clear" button (if multiple restaurants)
   - Items list with quantity controls

3. **Delivery Charges Info Box** (Delivery mode only):
   - Breakdown of charges
   - First restaurant: ₹40
   - Additional restaurants: ₹30 each
   - Total delivery charges

4. **Bill Summary**:
   - Item Total
   - Delivery Charges (with restaurant count)
   - GST (5%)
   - Grand Total (bold, green)

5. **Checkout Button**:
   - Shows grand total
   - "Proceed to Checkout • ₹XXX"

---

## 🔄 **User Flows**

### **Delivery Mode (Default)**
1. User browses restaurants
2. Adds items from Restaurant A → Cart shows ₹40 delivery
3. Adds items from Restaurant B → Cart shows ₹70 delivery (₹40 + ₹30)
4. Adds items from Restaurant C → Cart shows ₹100 delivery (₹40 + ₹30 + ₹30)
5. Can clear individual restaurants
6. Proceeds to checkout with all restaurants

### **Dine-In Mode**
1. User switches to Dine-In mode
2. Adds items from Restaurant A
3. Tries to add from Restaurant B → **Alert shown**: "Can only order from one restaurant"
4. Must clear cart to order from different restaurant
5. No delivery charges
6. Can enter table number at checkout

### **Mode Switching**
- **Delivery → Dine-In**: Only allowed if 1 or 0 restaurants in cart
- **Dine-In → Delivery**: Always allowed

---

## 📊 **Pricing Logic**

### **Delivery Charges**
```typescript
const BASE_DELIVERY_CHARGE = 40;
const ADDITIONAL_RESTAURANT_CHARGE = 30;

// Calculation:
if (restaurantCount === 0) return 0;
if (restaurantCount === 1) return 40;
return 40 + (restaurantCount - 1) * 30;

// Examples:
// 1 restaurant: ₹40
// 2 restaurants: ₹40 + ₹30 = ₹70
// 3 restaurants: ₹40 + ₹30 + ₹30 = ₹100
// 4 restaurants: ₹40 + ₹30 + ₹30 + ₹30 = ₹130
```

### **Tax Calculation**
```typescript
const itemTotal = sum of all items;
const deliveryCharges = calculated above;
const gst = (itemTotal + deliveryCharges) * 0.05; // 5%
const grandTotal = itemTotal + deliveryCharges + gst;
```

---

## 🎯 **Next Steps**

### **Phase 1: Checkout Flow** (Next Priority)
- [ ] Create checkout/address screen
- [ ] Collect delivery address (delivery mode)
- [ ] Collect table number (dine-in mode)
- [ ] Collect phone number
- [ ] Order notes/instructions

### **Phase 2: QR Scanner**
- [ ] Install camera/barcode scanner packages
- [ ] Create QR scanner screen
- [ ] Generate QR codes for restaurants
- [ ] Scan → Load restaurant menu

### **Phase 3: Payment Integration**
- [ ] Razorpay integration (delivery mode)
- [ ] Cash payment option (dine-in mode)
- [ ] Payment success/failure handling

### **Phase 4: Order Creation**
- [ ] Create separate orders for each restaurant
- [ ] Include order_mode, delivery_charge, table_number
- [ ] Send to restaurant dashboard
- [ ] Order confirmation

### **Phase 5: Restaurant Dashboard**
- [ ] Separate tabs for dine-in/delivery orders
- [ ] Show table number for dine-in
- [ ] Show delivery address for delivery
- [ ] Order acceptance/rejection
- [ ] Status updates

---

## 🧪 **Testing Scenarios**

### **Test Case 1: Single Restaurant Delivery**
1. Add items from Restaurant A
2. Verify delivery charge: ₹40
3. Verify grand total = items + ₹40 + GST

### **Test Case 2: Multi-Restaurant Delivery**
1. Add items from Restaurant A
2. Add items from Restaurant B
3. Verify delivery charge: ₹70
4. Add items from Restaurant C
5. Verify delivery charge: ₹100
6. Clear Restaurant B
7. Verify delivery charge: ₹70

### **Test Case 3: Dine-In Mode**
1. Switch to Dine-In
2. Add items from Restaurant A
3. Try adding from Restaurant B
4. Verify alert shown
5. Verify delivery charge: ₹0

### **Test Case 4: Mode Switching**
1. Add items from 2 restaurants
2. Try switching to Dine-In
3. Verify alert shown
4. Clear one restaurant
5. Switch to Dine-In
6. Verify successful

---

## 📱 **Screenshots Needed**

1. Cart with single restaurant (delivery mode)
2. Cart with multiple restaurants (delivery mode)
3. Delivery charges breakdown
4. Dine-in mode cart
5. Alert when adding different restaurant in dine-in
6. Alert when switching modes with multiple restaurants

---

## 🚀 **Status**

- ✅ **Cart Store**: Fully implemented
- ✅ **Cart UI**: Fully implemented
- ✅ **Restaurant Detail**: Updated
- ✅ **Database**: Schema updated
- ⏳ **Checkout Flow**: Pending
- ⏳ **QR Scanner**: Pending
- ⏳ **Payment**: Pending
- ⏳ **Restaurant Dashboard**: Pending

**Ready for testing and checkout flow implementation!**
