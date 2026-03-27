export interface Restaurant {
    id: string;
    name: string;
    description: string | null;
    cuisine_type: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    image_url: string | null;
    rating: number | null;
    average_cost: number | null;
    opening_time: string | null;
    closing_time: string | null;
    created_at: string;
    updated_at: string;
}

export interface MenuCategory {
    id: string;
    restaurant_id: string;
    name: string;
    description: string | null;
    display_order: number;
    created_at: string;
    updated_at: string;
}

export interface MenuItem {
    id: string;
    category_id: string;
    name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    is_available: boolean;
    is_vegetarian: boolean;
    is_vegan: boolean;
    spice_level: number | null;
    preparation_time: number | null;
    calories: number | null;
    allergens: string[] | null;
    display_order: number;
    created_at: string;
    updated_at: string;
}

export interface CartItem {
    menuItem: MenuItem;
    quantity: number;
    restaurant: Restaurant;
    category: MenuCategory;
}

export interface Order {
    id: string;
    user_id: string;
    restaurant_id: string;
    status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled' | 'pending_payment';
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
    payment_method: 'online' | 'cash';
    total_amount: number;
    order_mode: 'dine-in' | 'delivery';
    table_number?: string | null;
    delivery_address: string | null;
    delivery_phone: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
    // Related data
    restaurants?: Restaurant;
    order_items?: OrderItem[];
}

export interface OrderItem {
    id: string;
    order_id: string;
    menu_item_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    notes?: string;
    created_at: string;
    // Related data
    menu_items?: MenuItem;
}

export interface User {
    id: string;
    email: string;
    full_name: string | null;
    phone: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
}
