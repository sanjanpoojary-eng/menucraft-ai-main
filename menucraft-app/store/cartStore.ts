import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, MenuItem, Restaurant, MenuCategory } from '../lib/types';

export type OrderMode = 'dine-in' | 'delivery';

interface RestaurantCart {
    restaurant: Restaurant;
    items: CartItem[];
    deliveryCharge: number;
}

interface CartStore {
    orderMode: OrderMode;
    restaurantCarts: RestaurantCart[];
    setOrderMode: (mode: OrderMode) => void;
    addItem: (menuItem: MenuItem, restaurant: Restaurant, category: MenuCategory) => Promise<boolean>;
    removeItem: (menuItemId: string, restaurantId: string) => void;
    updateQuantity: (menuItemId: string, restaurantId: string, quantity: number) => void;
    clearCart: () => void;
    clearRestaurantCart: (restaurantId: string) => void;
    getTotal: () => number;
    getItemCount: () => number;
    getRestaurantCount: () => number;
    getTotalDeliveryCharges: () => number;
    getGrandTotal: () => number;
    loadCart: () => Promise<void>;
    tableNumber: string | null;
    setTableNumber: (table: string | null) => void;
    appliedCoupon: any | null;
    applyCoupon: (coupon: any) => void;
    removeCoupon: () => void;
    getDiscount: () => number;
}

const BASE_DELIVERY_CHARGE = 40; // Base delivery charge per restaurant
const ADDITIONAL_RESTAURANT_CHARGE = 30; // Extra charge for each additional restaurant

export const useCartStore = create<CartStore>((set, get) => ({
    orderMode: 'delivery',
    restaurantCarts: [],

    setOrderMode: (mode) => {
        set({
            orderMode: mode,
            // Clear table number if switching away from dine-in
            tableNumber: mode === 'delivery' ? null : get().tableNumber
        });
        AsyncStorage.setItem('orderMode', mode);
        if (mode === 'delivery') {
            AsyncStorage.removeItem('tableNumber');
        }
    },

    tableNumber: null,

    setTableNumber: (table) => {
        set({ tableNumber: table });
        if (table) {
            AsyncStorage.setItem('tableNumber', table);
        } else {
            AsyncStorage.removeItem('tableNumber');
        }
    },

    addItem: async (menuItem, restaurant, category) => {
        const { orderMode, restaurantCarts } = get();

        // Ensure restaurantCarts is always an array
        const carts = restaurantCarts || [];

        // Find existing restaurant cart
        const existingRestaurantIndex = carts.findIndex(
            rc => rc.restaurant.id === restaurant.id
        );

        // For dine-in mode, only allow items from one restaurant
        if (orderMode === 'dine-in' && carts.length > 0 && existingRestaurantIndex === -1) {
            // Alert user they can't add from different restaurant in dine-in mode
            return false;
        }

        // For delivery mode, warn if adding from different restaurant
        if (orderMode === 'delivery' && carts.length > 0 && existingRestaurantIndex === -1) {
            // This will trigger a confirmation dialog in the UI
            // For now, we'll allow it but the UI should show the extra charge
        }

        let newRestaurantCarts = [...carts];

        if (existingRestaurantIndex >= 0) {
            // Restaurant already in cart, add/update item
            const existingCart = newRestaurantCarts[existingRestaurantIndex];
            const items = existingCart.items || [];
            const existingItem = items.find(item => item.menuItem.id === menuItem.id);

            if (existingItem) {
                // Update quantity
                existingCart.items = items.map(item =>
                    item.menuItem.id === menuItem.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                // Add new item
                existingCart.items = [...items, { menuItem, quantity: 1, restaurant, category }];
            }
        } else {
            // New restaurant, create new cart
            newRestaurantCarts.push({
                restaurant,
                items: [{ menuItem, quantity: 1, restaurant, category }],
                deliveryCharge: BASE_DELIVERY_CHARGE
            });
        }

        set({ restaurantCarts: newRestaurantCarts });
        await AsyncStorage.setItem('cart', JSON.stringify(newRestaurantCarts));
        return true;
    },

    removeItem: (menuItemId, restaurantId) => {
        const newRestaurantCarts = get().restaurantCarts.map(rc => {
            if (rc.restaurant.id === restaurantId) {
                const items = rc.items || [];
                return {
                    ...rc,
                    items: items.filter(item => item.menuItem.id !== menuItemId)
                };
            }
            return rc;
        }).filter(rc => (rc.items || []).length > 0); // Remove empty restaurant carts

        set({ restaurantCarts: newRestaurantCarts });
        AsyncStorage.setItem('cart', JSON.stringify(newRestaurantCarts));
    },

    updateQuantity: (menuItemId, restaurantId, quantity) => {
        if (quantity <= 0) {
            get().removeItem(menuItemId, restaurantId);
            return;
        }

        const newRestaurantCarts = get().restaurantCarts.map(rc => {
            if (rc.restaurant.id === restaurantId) {
                const items = rc.items || [];
                return {
                    ...rc,
                    items: items.map(item =>
                        item.menuItem.id === menuItemId
                            ? { ...item, quantity }
                            : item
                    )
                };
            }
            return rc;
        });

        set({ restaurantCarts: newRestaurantCarts });
        AsyncStorage.setItem('cart', JSON.stringify(newRestaurantCarts));
    },

    clearCart: () => {
        set({ restaurantCarts: [] });
        AsyncStorage.removeItem('cart');
    },

    clearRestaurantCart: (restaurantId) => {
        const newRestaurantCarts = get().restaurantCarts.filter(
            rc => rc.restaurant.id !== restaurantId
        );
        set({ restaurantCarts: newRestaurantCarts });
        AsyncStorage.setItem('cart', JSON.stringify(newRestaurantCarts));
    },

    getTotal: () => {
        const carts = get().restaurantCarts || [];
        return carts.reduce((total, rc) => {
            const restaurantTotal = (rc.items || []).reduce(
                (sum, item) => sum + (item.menuItem.price * item.quantity),
                0
            );
            return total + restaurantTotal;
        }, 0);
    },

    getItemCount: () => {
        const state = get();
        if (!state || !state.restaurantCarts) return 0;
        const carts = state.restaurantCarts;
        if (!Array.isArray(carts)) return 0;
        return carts.reduce((count, rc) => {
            if (!rc || !rc.items || !Array.isArray(rc.items)) return count;
            return count + rc.items.reduce((sum, item) => sum + (item?.quantity || 0), 0);
        }, 0);
    },

    getRestaurantCount: () => {
        return (get().restaurantCarts || []).length;
    },

    getTotalDeliveryCharges: () => {
        const { orderMode, restaurantCarts } = get();
        if (orderMode === 'dine-in') return 0;

        const carts = restaurantCarts || [];
        const count = carts.length;
        if (count === 0) return 0;
        if (count === 1) return BASE_DELIVERY_CHARGE;

        // First restaurant: base charge, additional restaurants: extra charge each
        return BASE_DELIVERY_CHARGE + (count - 1) * ADDITIONAL_RESTAURANT_CHARGE;
    },

    appliedCoupon: null,
    applyCoupon: (coupon) => set({ appliedCoupon: coupon }),
    removeCoupon: () => set({ appliedCoupon: null }),
    getDiscount: () => {
        const { appliedCoupon, restaurantCarts } = get();
        if (!appliedCoupon) return 0;

        const subtotal = get().getTotal();

        // Validation check for min order
        if (appliedCoupon.min_order_value && subtotal < appliedCoupon.min_order_value) {
            return 0;
        }

        let discount = 0;
        if (appliedCoupon.discount_type === 'percentage') {
            discount = (subtotal * appliedCoupon.discount_value) / 100;
        } else {
            discount = appliedCoupon.discount_value;
        }

        // Apply max discount limit
        if (appliedCoupon.max_discount_value && appliedCoupon.max_discount_value > 0) {
            discount = Math.min(discount, appliedCoupon.max_discount_value);
        }

        return Math.floor(discount);
    },

    getGrandTotal: () => {
        return get().getTotal() + get().getTotalDeliveryCharges() - get().getDiscount();
    },

    loadCart: async () => {
        try {
            const [cartData, orderModeData] = await Promise.all([
                AsyncStorage.getItem('cart'),
                AsyncStorage.getItem('orderMode')
            ]);

            if (cartData) {
                const parsed = JSON.parse(cartData);
                const validated = Array.isArray(parsed)
                    ? parsed.filter(rc => rc && rc.restaurant && Array.isArray(rc.items))
                    : [];
                set({ restaurantCarts: validated });
            }
            if (orderModeData) {
                set({ orderMode: orderModeData as OrderMode });
            }

            const tableNumberData = await AsyncStorage.getItem('tableNumber');
            if (tableNumberData) {
                set({ tableNumber: tableNumberData });
            }
        } catch (error) {
            console.error('Error loading cart:', error);
            set({ restaurantCarts: [] }); // Ensure it's always an array
        }
    },
}));
