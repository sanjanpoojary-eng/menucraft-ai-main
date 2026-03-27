# QR Scanner Implementation Guide

## 📦 **Required Packages**

```bash
npx expo install expo-camera expo-barcode-scanner
```

## 🎯 **QR Code Format**

### **Restaurant QR Code Data**
```json
{
  "type": "menucraft_restaurant",
  "restaurant_id": "uuid-here",
  "restaurant_name": "Restaurant Name",
  "table_number": "5" // optional
}
```

### **Encoded QR Code**
```
menucraft://restaurant/{restaurant_id}?table={table_number}
```

## 📱 **Mobile App Implementation**

### **1. QR Scanner Screen** (`app/qr-scanner.tsx`)
- Camera permission request
- QR code scanning
- Decode restaurant data
- Auto-navigate to restaurant menu
- Auto-set dine-in mode

### **2. Home Screen Integration**
- Add QR scanner button in dine-in mode
- Show scanner icon in header

### **3. Flow**
1. User switches to Dine-In mode
2. Taps "Scan QR" button
3. Camera opens
4. Scans restaurant QR code
5. Automatically:
   - Sets mode to dine-in
   - Navigates to restaurant menu
   - Pre-fills table number (if in QR)

## 🖥️ **Restaurant Dashboard Implementation**

### **1. QR Code Generator**
- Generate unique QR code for restaurant
- Option to include table number
- Download as PNG/SVG
- Print-friendly format

### **2. QR Code Display**
- Show in restaurant settings
- Multiple QR codes for different tables
- Regenerate if needed

## 🔧 **Implementation Steps**

### **Step 1: Install Packages**
```bash
cd menucraft-app
npx expo install expo-camera expo-barcode-scanner
```

### **Step 2: Create QR Scanner Screen**
Create `app/qr-scanner.tsx` with:
- Camera permission handling
- Barcode scanning
- QR data parsing
- Navigation logic

### **Step 3: Update Home Screen**
Add QR scanner button when in dine-in mode

### **Step 4: Restaurant Dashboard**
Add QR code generation and display

## 📋 **Testing Checklist**

- [ ] Camera permission requested
- [ ] QR code scans correctly
- [ ] Restaurant ID extracted
- [ ] Table number extracted (if present)
- [ ] Auto-navigate to restaurant
- [ ] Dine-in mode auto-set
- [ ] Invalid QR codes handled

## 🎨 **UI Components**

### **QR Scanner Screen**
- Camera viewfinder
- Scanning indicator
- Permission denied message
- Cancel button
- Instructions text

### **Home Screen**
- "Scan QR" button (dine-in mode)
- Scanner icon

### **Restaurant Dashboard**
- QR code preview
- Download button
- Print button
- Table number selector

## 🔐 **Security**

- Validate QR code format
- Verify restaurant exists
- Handle malicious QR codes
- Rate limiting on scans

## 📊 **Analytics**

Track:
- QR scans per restaurant
- Table-wise orders
- Scan success rate
- Popular tables

---

**Ready to implement!**
