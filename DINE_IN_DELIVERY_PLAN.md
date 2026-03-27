# MenuCraft - Dine-In & Delivery Implementation Plan

## 🎯 **Core Features**

### **1. Two Order Modes**

#### **Dine-In Mode**
- User scans restaurant QR code OR searches for restaurant
- Can only order from ONE restaurant at a time
- No delivery charges
- Optional table number
- Order goes directly to restaurant dashboard
- Payment at restaurant (cash/card)

#### **Delivery Mode**
- User can browse all restaurants
- Can add items from MULTIPLE restaurants
- **Delivery Charges:**
  - 1 restaurant: ₹40 base delivery charge
  - 2+ restaurants: ₹40 + ₹30 per additional restaurant
  - Example: 3 restaurants = ₹40 + ₹30 + ₹30 = ₹100
- Each restaurant delivers their own items
- Online payment required

---

## 📱 **Mobile App Changes**

### **Phase 1: Cart System** ✅ DONE
- [x] Enhanced cart store with `orderMode`
- [x] Multi-restaurant cart support
- [x] Delivery charge calculation
- [x] Separate carts per restaurant

### **Phase 2: Home Screen**
- [ ] Add "Dine-In" / "Delivery" toggle at top
- [ ] Show QR scanner button in dine-in mode
- [ ] Update UI based on selected mode

### **Phase 3: QR Code Scanner**
- [ ] Install QR scanner library
- [ ] Create QR scanner screen
- [ ] Generate unique QR codes for each restaurant
- [ ] Scan → Load restaurant menu directly

### **Phase 4: Cart Screen**
- [ ] Show items grouped by restaurant
- [ ] Display delivery charges breakdown
- [ ] Show warning when adding from new restaurant
- [ ] "Clear Restaurant" option for each restaurant
- [ ] Mode indicator (Dine-In / Delivery)

### **Phase 5: Checkout Flow**
- [ ] Dine-In: Table number input (optional)
- [ ] Delivery: Address + Phone required
- [ ] Show delivery charges clearly
- [ ] Payment integration (Razorpay for delivery)
- [ ] Cash payment option for dine-in

### **Phase 6: Order Tracking**
- [ ] Show order mode in order history
- [ ] Different UI for dine-in vs delivery orders
- [ ] Real-time status updates

---

## 🖥️ **Restaurant Dashboard Changes**

### **Phase 1: Order Reception**
- [ ] Separate tabs for "Dine-In" and "Delivery" orders
- [ ] Show table number for dine-in orders
- [ ] Show delivery address for delivery orders
- [ ] Audio notification for new orders

### **Phase 2: Order Management**
- [ ] Accept/Reject orders
- [ ] Update order status
- [ ] Mark as "Ready for Pickup" (delivery)
- [ ] Mark as "Served" (dine-in)

### **Phase 3: QR Code Management**
- [ ] Generate unique QR code for restaurant
- [ ] Download/Print QR code
- [ ] QR code for each table (optional)

---

## 🗄️ **Database Changes** ✅ DONE

### **Orders Table**
- [x] `order_mode` - 'dine-in' or 'delivery'
- [x] `delivery_charge` - Numeric
- [x] `table_number` - Text (optional)

---

## 🔧 **Technical Implementation**

### **Cart Logic**
```typescript
// Dine-In Mode
- Only 1 restaurant allowed
- No delivery charges
- Table number optional

// Delivery Mode
- Multiple restaurants allowed
- Delivery charges:
  - 1 restaurant: ₹40
  - 2 restaurants: ₹70 (₹40 + ₹30)
  - 3 restaurants: ₹100 (₹40 + ₹30 + ₹30)
```

### **QR Code Format**
```json
{
  "type": "menucraft_restaurant",
  "restaurant_id": "uuid",
  "table_number": "5" // optional
}
```

### **Order Creation**
```typescript
// For each restaurant in cart:
createOrder({
  restaurant_id,
  items: [...],
  order_mode: 'dine-in' | 'delivery',
  delivery_charge: calculated_charge,
  table_number: optional,
  delivery_address: required_for_delivery,
  delivery_phone: required_for_delivery
})
```

---

## 📦 **Required Packages**

### **Mobile App**
```bash
npm install expo-camera expo-barcode-scanner
npm install react-native-qrcode-svg
```

### **Restaurant Dashboard**
```bash
npm install qrcode.react
```

---

## 🎨 **UI/UX Flow**

### **User Journey - Dine-In**
1. Open app → Select "Dine-In" mode
2. Scan QR code at restaurant table
3. Browse menu → Add items
4. Review cart → Enter table number (optional)
5. Place order → Order sent to restaurant dashboard
6. Pay at restaurant

### **User Journey - Delivery**
1. Open app → Select "Delivery" mode (default)
2. Browse restaurants → Add items
3. Add from multiple restaurants (shows extra charge)
4. Review cart → See delivery charges breakdown
5. Enter delivery address + phone
6. Pay online (Razorpay)
7. Track order status

---

## 🚀 **Next Steps**

### **Immediate (Priority 1)**
1. Update home screen with mode toggle
2. Update cart screen to show restaurant groups
3. Add delivery charge display
4. Test multi-restaurant cart

### **Short Term (Priority 2)**
1. Implement QR scanner
2. Generate QR codes for restaurants
3. Update checkout flow
4. Add table number input

### **Medium Term (Priority 3)**
1. Update restaurant dashboard
2. Add order mode filters
3. Implement order notifications
4. Add payment integration

---

## 💡 **Business Logic**

### **Delivery Charges**
- Encourages single-restaurant orders
- Covers logistics of multiple deliveries
- Transparent pricing

### **Dine-In Benefits**
- No delivery charges
- Faster service
- Direct restaurant interaction
- QR code convenience

### **Multi-Restaurant Orders**
- Flexibility for users
- Extra revenue from delivery charges
- Each restaurant handles their own delivery

---

## 📊 **Status**

- ✅ Cart store updated
- ✅ Database schema updated
- ⏳ UI implementation pending
- ⏳ QR scanner pending
- ⏳ Restaurant dashboard pending

**Ready to proceed with UI implementation!**
