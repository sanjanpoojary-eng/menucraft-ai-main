# MenuCraft Customer App

A modern React Native mobile application for browsing restaurants, viewing menus, and placing orders. Built with Expo and powered by Supabase.

## Features

### 🍽️ Restaurant Browsing
- Browse all available restaurants
- Search restaurants by name or cuisine type
- View restaurant details, ratings, and operating hours
- Pull-to-refresh for latest updates

### 📋 Menu Exploration
- Browse menu items organized by categories
- View detailed item information (price, description, dietary info)
- See preparation time, spice level, and allergen information
- High-quality food images

### 🛒 Shopping Cart
- Add items to cart with quantity selection
- Update quantities or remove items
- Real-time price calculation with tax
- Persistent cart across app sessions

### 📦 Order Management
- Place orders with delivery information
- Track order status in real-time
- View order history
- Order status indicators (pending, confirmed, preparing, ready, delivered)

### 👤 User Authentication
- Sign up with email and password
- Secure login with Supabase Auth
- Profile management
- Logout functionality

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL database, Authentication)
- **Navigation**: Expo Router (file-based routing)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: Zustand
- **Storage**: AsyncStorage

## Project Structure

```
menucraft-app/
├── app/                      # Expo Router screens
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── index.tsx        # Restaurants list
│   │   ├── cart.tsx         # Shopping cart
│   │   ├── orders.tsx       # Order history
│   │   └── profile.tsx      # User profile
│   ├── restaurant/          # Restaurant details
│   │   └── [id].tsx         # Dynamic restaurant page
│   ├── menu-item/           # Menu item details
│   │   └── [id].tsx         # Dynamic menu item page
│   ├── auth/                # Authentication screens
│   │   ├── login.tsx        # Login screen
│   │   └── signup.tsx       # Sign up screen
│   └── _layout.tsx          # Root layout
├── lib/                     # Core utilities
│   ├── supabase.ts          # Supabase client config
│   ├── types.ts             # TypeScript types
│   └── api.ts               # API service functions
├── store/                   # State management
│   └── cartStore.ts         # Cart state with Zustand
├── assets/                  # Images and static files
├── .env                     # Environment variables
├── tailwind.config.js       # Tailwind configuration
└── package.json             # Dependencies

```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Emulator

### Installation

1. Navigate to the app directory:
```bash
cd menucraft-app
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=https://hlhxruvgngdrucqbovvc.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### Running the App

Start the development server:
```bash
npm start
```

Run on specific platforms:
```bash
# iOS (Mac only)
npm run ios

# Android
npm run android

# Web
npm run web
```

## Database Schema

The app connects to the following Supabase tables:

- `restaurants` - Restaurant information
- `menu_categories` - Menu category organization
- `menu_items` - Individual menu items
- `orders` - Customer orders
- `order_items` - Items in each order

## Key Features Implementation

### Cart Persistence
The shopping cart uses Zustand with AsyncStorage to persist cart data across app sessions.

### Authentication Flow
- Users can browse restaurants and menus without logging in
- Login required for placing orders and viewing order history
- Supabase Auth handles secure authentication

### Real-time Updates
- Pull-to-refresh on all list screens
- Real-time order status updates from Supabase

### Responsive Design
- NativeWind (Tailwind CSS) for consistent styling
- Optimized for both iOS and Android
- Smooth animations and transitions

## Color Scheme

- **Primary**: Red (#ef4444) - Action buttons, highlights
- **Secondary**: Green (#22c55e) - Success states, vegetarian indicators
- **Background**: Gray (#f9fafb) - App background
- **Text**: Gray scale for hierarchy

## Future Enhancements

- [ ] Payment integration
- [ ] Real-time order tracking with maps
- [ ] Push notifications for order updates
- [ ] Favorites and saved restaurants
- [ ] Reviews and ratings
- [ ] Delivery address management
- [ ] Multiple payment methods
- [ ] Order scheduling
- [ ] Loyalty rewards program

## Troubleshooting

### Common Issues

1. **Metro bundler errors**: Clear cache with `npx expo start -c`
2. **Module not found**: Delete `node_modules` and reinstall
3. **Supabase connection**: Verify environment variables in `.env`

## License

This project is part of the MenuCraft AI platform.

## Support

For issues or questions, please contact the development team.
