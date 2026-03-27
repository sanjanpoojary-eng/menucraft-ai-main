import { View, Text, FlatList, TouchableOpacity, Image, Alert, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../store/cartStore';
import { supabase } from '../../lib/supabase';
import { createOrder, validateOffer } from '../../lib/api';
import { useState } from 'react';

export default function CartScreen() {
    const router = useRouter();
    const {
        orderMode,
        restaurantCarts,
        setOrderMode,
        updateQuantity,
        removeItem,
        clearCart,
        clearRestaurantCart,
        getTotal,
        getRestaurantCount,
        getTotalDeliveryCharges,
        getGrandTotal,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        getDiscount,
    } = useCartStore();

    const [placingOrder, setPlacingOrder] = useState(false);
    const [couponCode, setCouponCode] = useState('');

    const handleApplyCoupon = async () => {
        if (!couponCode) return;

        try {
            // Use the first restaurant's ID if available, otherwise generic
            const restaurantId = restaurantCarts[0]?.restaurant.id;
            if (!restaurantId) return;

            const coupon = await validateOffer(couponCode, restaurantId);

            // Additional check for min order value
            const subtotal = getTotal();
            if (coupon.min_order_value && subtotal < coupon.min_order_value) {
                Alert.alert('Min Order Required', `This coupon requires a minimum order of ₹${coupon.min_order_value}`);
                return;
            }

            applyCoupon(coupon);
            Alert.alert('Success', 'Coupon applied successfully!');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to apply coupon');
        }
    };

    const handleCheckout = async () => {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            Alert.alert(
                'Login Required',
                'Please login to place an order',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Login', onPress: () => router.push('/auth/login') },
                ]
            );
            return;
        }

        if (restaurantCarts.length === 0) {
            Alert.alert('Empty Cart', 'Please add items to your cart first');
            return;
        }

        // Navigate to checkout/address screen
        router.push('/address/checkout');
    };

    const handleRemoveItem = (itemId: string, restaurantId: string, itemName: string) => {
        Alert.alert(
            'Remove Item',
            `Remove ${itemName} from cart?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => removeItem(itemId, restaurantId) },
            ]
        );
    };

    const handleClearRestaurant = (restaurantName: string, restaurantId: string) => {
        Alert.alert(
            'Clear Restaurant',
            `Remove all items from ${restaurantName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: () => clearRestaurantCart(restaurantId) },
            ]
        );
    };

    const handleModeToggle = () => {
        if (restaurantCarts.length > 1) {
            Alert.alert(
                'Cannot Switch to Dine-In',
                'Dine-in mode only allows items from one restaurant. Please clear extra restaurants first.',
                [{ text: 'OK' }]
            );
            return;
        }
        setOrderMode(orderMode === 'dine-in' ? 'delivery' : 'dine-in');
    };

    const renderCartItem = (item: any, restaurantId: string) => (
        <View key={item.menuItem.id} className="bg-white rounded-xl mb-3 p-4 flex-row border border-gray-100">
            {item.menuItem.image_url ? (
                <Image
                    source={{ uri: item.menuItem.image_url }}
                    className="w-20 h-20 rounded-lg"
                    resizeMode="cover"
                />
            ) : (
                <View className="w-20 h-20 rounded-lg bg-gray-200 items-center justify-center">
                    <Text className="text-2xl">🍽️</Text>
                </View>
            )}

            <View className="flex-1 ml-4">
                <Text className="text-base font-semibold text-gray-900 mb-1">
                    {item.menuItem.name}
                </Text>
                {item.menuItem.description && (
                    <Text className="text-xs text-gray-500 mb-2" numberOfLines={1}>
                        {item.menuItem.description}
                    </Text>
                )}
                <Text className="text-lg font-bold text-green-600">
                    ₹{item.menuItem.price.toFixed(0)}
                </Text>
            </View>

            <View className="items-end justify-between">
                <TouchableOpacity
                    onPress={() => handleRemoveItem(item.menuItem.id, restaurantId, item.menuItem.name)}
                    className="p-1"
                >
                    <Text className="text-red-500 text-lg">🗑️</Text>
                </TouchableOpacity>

                <View className="flex-row items-center bg-green-50 border border-green-600 rounded-lg">
                    <TouchableOpacity
                        onPress={() => updateQuantity(item.menuItem.id, restaurantId, item.quantity - 1)}
                        className="px-3 py-1"
                    >
                        <Text className="text-xl font-bold text-green-600">−</Text>
                    </TouchableOpacity>

                    <Text className="px-3 py-1 font-bold text-green-600">
                        {item.quantity}
                    </Text>

                    <TouchableOpacity
                        onPress={() => updateQuantity(item.menuItem.id, restaurantId, item.quantity + 1)}
                        className="px-3 py-1"
                    >
                        <Text className="text-xl font-bold text-green-600">+</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    const renderRestaurantCart = (restaurantCart: any) => {
        const restaurantTotal = (restaurantCart.items || []).reduce(
            (sum: number, item: any) => sum + (item.menuItem.price * item.quantity),
            0
        );

        return (
            <View key={restaurantCart.restaurant.id} className="mb-4">
                {/* Restaurant Header */}
                <View className="bg-white rounded-t-xl p-4 flex-row items-center justify-between border-b border-gray-200">
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-gray-900">
                            {restaurantCart.restaurant.name}
                        </Text>
                        <Text className="text-sm text-gray-600 mt-1">
                            {restaurantCart.items.length} item(s) • ₹{restaurantTotal.toFixed(0)}
                        </Text>
                    </View>
                    {restaurantCarts.length > 1 && (
                        <TouchableOpacity
                            onPress={() => handleClearRestaurant(restaurantCart.restaurant.name, restaurantCart.restaurant.id)}
                            className="ml-3 bg-red-50 px-3 py-2 rounded-lg"
                        >
                            <Text className="text-red-600 text-xs font-bold">Clear</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Items */}
                <View className="bg-gray-50 rounded-b-xl p-3">
                    {restaurantCart.items.map((item: any) => renderCartItem(item, restaurantCart.restaurant.id))}
                </View>
            </View>
        );
    };

    if (restaurantCarts.length === 0) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <Text className="text-6xl mb-4">🛒</Text>
                <Text className="text-gray-600 text-lg font-semibold">Your cart is empty</Text>
                <Text className="text-gray-500 text-sm mt-2 mb-6">Add items to get started</Text>
                <TouchableOpacity
                    onPress={() => router.push('/')}
                    className="bg-green-600 px-6 py-3 rounded-lg"
                >
                    <Text className="text-white font-semibold">Browse Restaurants</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const subtotal = getTotal();
    const deliveryCharges = getTotalDeliveryCharges();
    const tax = (subtotal + deliveryCharges) * 0.05; // 5% GST
    const grandTotal = getGrandTotal() + tax;

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header with Mode Toggle */}
            <View className="bg-white px-4 py-3 border-b border-gray-200">
                <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-xl font-bold text-gray-900">Your Cart</Text>
                    <TouchableOpacity
                        onPress={handleModeToggle}
                        className={`flex-row items-center px-4 py-2 rounded-full ${orderMode === 'dine-in' ? 'bg-orange-500' : 'bg-green-600'}`}
                    >
                        <Text className="text-white text-xs font-bold mr-1">
                            {orderMode === 'dine-in' ? '🍽️ DINE-IN' : '🛵 DELIVERY'}
                        </Text>
                    </TouchableOpacity>
                </View>
                {orderMode === 'delivery' && restaurantCarts.length > 1 && (
                    <View className="bg-orange-50 border border-orange-200 rounded-lg p-2">
                        <Text className="text-orange-800 text-xs">
                            ⚠️ Multiple restaurants: Extra delivery charges apply
                        </Text>
                    </View>
                )}
            </View>

            <ScrollView
                contentContainerStyle={{ padding: 16, paddingBottom: 250 }}
                showsVerticalScrollIndicator={false}
            >
                {restaurantCarts.map(renderRestaurantCart)}

                {/* Apply Coupon Section */}
                <View className="bg-white rounded-xl p-4 mt-2 border border-gray-100 mb-4">
                    <Text className="text-gray-900 font-bold mb-3">Apply Coupon</Text>
                    <View className="flex-row gap-2">
                        <View className="flex-1 bg-gray-50 rounded-lg px-3 py-2 flex-row items-center border border-gray-200">
                            <Text className="mr-2 text-lg">🏷️</Text>
                            <TextInput
                                placeholder="Enter Promo Code"
                                value={couponCode}
                                onChangeText={setCouponCode}
                                autoCapitalize="characters"
                                className="flex-1 text-gray-900 font-semibold h-10"
                            />
                            {appliedCoupon && (
                                <TouchableOpacity onPress={() => { removeCoupon(); setCouponCode(''); }}>
                                    <Text className="text-red-500 font-bold text-xs ml-2">REMOVE</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={handleApplyCoupon}
                            disabled={!couponCode || !!appliedCoupon}
                            className={`${!couponCode || !!appliedCoupon ? 'bg-gray-300' : 'bg-green-600'} px-4 py-2 rounded-lg justify-center`}
                        >
                            <Text className="text-white font-bold text-sm">Apply</Text>
                        </TouchableOpacity>
                    </View>
                    {appliedCoupon && (
                        <View className="bg-green-50 p-2 rounded-lg mt-3 border border-green-100 flex-row items-center">
                            <Text className="text-green-600 font-bold mr-2">✓</Text>
                            <Text className="text-green-700 text-xs flex-1">
                                {appliedCoupon.description || `${appliedCoupon.code} applied! Saving you extra.`}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Delivery Charges Info */}
                {orderMode === 'delivery' && restaurantCarts.length > 1 && (
                    <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                        <Text className="text-blue-900 font-bold mb-2">💡 Delivery Charges Breakdown</Text>
                        <Text className="text-blue-800 text-sm mb-1">
                            • First restaurant: ₹40
                        </Text>
                        {restaurantCarts.length > 1 && (
                            <Text className="text-blue-800 text-sm">
                                • Additional {restaurantCarts.length - 1} restaurant(s): ₹{(restaurantCarts.length - 1) * 30}
                            </Text>
                        )}
                        <View className="border-t border-blue-300 mt-2 pt-2">
                            <Text className="text-blue-900 font-bold">
                                Total Delivery: ₹{deliveryCharges}
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Bill Summary */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
                <View className="mb-4">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-600">Item Total</Text>
                        <Text className="text-gray-900 font-semibold">₹{subtotal.toFixed(0)}</Text>
                    </View>
                    {orderMode === 'delivery' && (
                        <View className="flex-row justify-between mb-2">
                            <Text className="text-gray-600">
                                Delivery Charges ({restaurantCarts.length} restaurant{restaurantCarts.length > 1 ? 's' : ''})
                            </Text>
                            <Text className="text-gray-900 font-semibold">₹{deliveryCharges.toFixed(0)}</Text>
                        </View>
                    )}
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-600">GST (5%)</Text>
                        <Text className="text-gray-900 font-semibold">₹{tax.toFixed(0)}</Text>
                    </View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-600 font-bold">Discount</Text>
                        <Text className="text-red-600 font-bold">-₹{getDiscount().toFixed(0)}</Text>
                    </View>
                    <View className="flex-row justify-between pt-2 border-t border-gray-200">
                        <Text className="text-lg font-bold text-gray-900">Grand Total</Text>
                        <Text className="text-lg font-bold text-green-600">₹{grandTotal.toFixed(0)}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={handleCheckout}
                    disabled={placingOrder}
                    className={`${placingOrder ? 'bg-gray-400' : 'bg-green-600'} py-4 rounded-lg items-center`}
                >
                    <Text className="text-white font-bold text-lg">
                        {placingOrder ? 'Processing...' : `Proceed to Checkout • ₹${grandTotal.toFixed(0)}`}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
