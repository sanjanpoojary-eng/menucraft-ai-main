import { supabase } from './supabase';
import { Restaurant, MenuCategory, MenuItem, Order, OrderItem } from './types';

// Restaurant APIs
export const fetchRestaurants = async (): Promise<Restaurant[]> => {
    const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_visible', true)
        .order('name');

    if (error) throw error;
    return data || [];
};

export const fetchRestaurantById = async (id: string): Promise<Restaurant | null> => {
    const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .eq('is_visible', true)
        .single();

    if (error) throw error;
    return data;
};

export const fetchRestaurantBySlug = async (slug: string): Promise<Restaurant | null> => {
    const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('slug', slug)
        .eq('is_visible', true)
        .single();

    if (error) throw error;
    return data;
};

// Menu Category APIs
export const fetchMenuCategories = async (restaurantId: string): Promise<MenuCategory[]> => {
    const { data, error } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('display_order');

    if (error) throw error;
    return data || [];
};

// Menu Item APIs
export const fetchMenuItemsByCategory = async (categoryId: string): Promise<MenuItem[]> => {
    const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('category_id', categoryId)
        .eq('is_available', true)
        .order('display_order');

    if (error) throw error;
    return data || [];
};

export const fetchMenuItemById = async (id: string): Promise<MenuItem | null> => {
    const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
};

export const fetchAllMenuItemsForRestaurant = async (restaurantId: string): Promise<MenuItem[]> => {
    const { data, error } = await supabase
        .from('menu_items')
        .select(`
      *,
      menu_categories!inner(restaurant_id)
    `)
        .eq('menu_categories.restaurant_id', restaurantId)
        .eq('is_available', true)
        .order('display_order');

    if (error) throw error;
    return data || [];
};

// Order APIs
export const createOrder = async (
    userId: string,
    restaurantId: string,
    items: { menu_item_id: string; quantity: number; price: number }[],
    totalAmount: number,
    deliveryAddress?: string,
    deliveryPhone?: string,
    notes?: string
): Promise<Order> => {
    // Create order
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            user_id: userId,
            restaurant_id: restaurantId,
            status: 'pending',
            total_amount: totalAmount,
            delivery_address: deliveryAddress,
            delivery_phone: deliveryPhone,
            notes: notes,
        })
        .select()
        .single();

    if (orderError) throw orderError;

    // Create order items
    const orderItems = items.map(item => ({
        order_id: order.id,
        menu_item_id: item.menu_item_id,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
    }));

    console.log('Creating order items:', orderItems);

    const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

    if (itemsError) {
        console.error('Error creating order items:', itemsError);
        throw itemsError;
    }

    return order;
};

export const fetchUserOrders = async (userId: string): Promise<Order[]> => {
    const { data, error } = await supabase
        .from('orders')
        .select(`
            *,
            restaurants (*),
            order_items (
                *,
                menu_items (*)
            )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const fetchOrderItems = async (orderId: string): Promise<OrderItem[]> => {
    const { data, error } = await supabase
        .from('order_items')
        .select(`
      *,
      menu_items(*)
    `)
        .eq('order_id', orderId);

    if (error) throw error;
    return data || [];
};

// Banners API
export const fetchBanners = async () => {
    const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .order('position');

    if (error) throw error;
    return data || [];
};

// Offers API
export const fetchOffers = async () => {
    const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('is_active', true)
        // .gte('expires_at', new Date().toISOString()) // Temporarily disabled if expires_at is null
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

export const validateOffer = async (code: string, restaurantId: string): Promise<any> => {
    const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('code', code.toUpperCase())
        .eq('is_active', true)
        .or(`restaurant_id.eq.${restaurantId},restaurant_id.is.null`)
        .single();

    if (error) throw new Error('Invalid or expired promo code');

    // Check expiry
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
        throw new Error('This promo code has expired');
    }

    return data;
};

// Advertisements API
export const fetchAdvertisements = async () => {
    const { data, error } = await supabase
        .from('advertisements')
        .select('*')
        .eq('is_active', true)
        .gte('end_date', new Date().toISOString())
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
};

// Search menu items across all restaurants
export const searchMenuItems = async (query: string): Promise<any[]> => {
    const { data, error } = await supabase
        .from('menu_items')
        .select(`
            *,
            menu_categories!inner(
                id,
                name,
                restaurant_id,
                restaurants!inner(
                    id,
                    name,
                    slug,
                    is_visible
                )
            )
        `)
        .eq('is_available', true)
        .eq('menu_categories.restaurants.is_visible', true)
        .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
        .limit(50);

    if (error) throw error;
    return data || [];
};

// Profile APIs
export const fetchUserProfile = async (userId: string): Promise<any> => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
};

export const updateUserProfile = async (userId: string, updates: any): Promise<any> => {
    const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

    if (error) throw error;
    return data;
};
