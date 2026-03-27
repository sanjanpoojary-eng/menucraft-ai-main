import { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';
import { supabase } from '../../lib/supabase';
import { createOrder } from '../../lib/api';
import { RazorpayWebView } from '../../components/RazorpayWebView';

export default function CheckoutScreen() {
    const router = useRouter();
    const {
        orderMode,
        restaurantCarts,
        getTotal,
        getTotalDeliveryCharges,
        getGrandTotal,
        getDiscount,
        appliedCoupon,
        clearCart,
        tableNumber: storeTableNumber,
    } = useCartStore();
    const { address } = useLocationStore();

    const [loading, setLoading] = useState(false);
    const [deliveryAddress, setDeliveryAddress] = useState(address || '');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [tableNumber, setTableNumber] = useState('');
    const [notes, setNotes] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'online' | 'cash'>('online');

    // Razorpay WebView state
    const [showRazorpay, setShowRazorpay] = useState(false);
    const [razorpayOptions, setRazorpayOptions] = useState<any>(null);
    const [createdOrders, setCreatedOrders] = useState<any[]>([]);

    useEffect(() => {
        if (address) {
            setDeliveryAddress(address);
        }
    }, [address]);

    useEffect(() => {
        if (storeTableNumber) {
            setTableNumber(storeTableNumber);
        }
    }, [storeTableNumber]);

    const validateForm = () => {
        if (orderMode === 'delivery') {
            if (!deliveryAddress.trim()) {
                Alert.alert('Missing Information', 'Please enter delivery address');
                return false;
            }
            if (!phoneNumber.trim()) {
                Alert.alert('Missing Information', 'Please enter phone number');
                return false;
            }
            if (phoneNumber.length < 10) {
                Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number');
                return false;
            }
        }
        return true;
    };

    const handlePlaceOrder = async () => {
        if (!validateForm()) return;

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

        setLoading(true);

        try {
            const deliveryCharges = getTotalDeliveryCharges();
            const itemTotal = getTotal();
            const discount = getDiscount();
            const gst = (itemTotal + deliveryCharges - discount) * 0.05;
            const grandTotal = itemTotal + deliveryCharges - discount + gst;

            // Create separate order for each restaurant
            const orderPromises = restaurantCarts.map(async (restaurantCart) => {
                const restaurantItemTotal = restaurantCart.items.reduce(
                    (sum, item) => sum + (item.menuItem.price * item.quantity),
                    0
                );

                // Calculate proportional share for delivery, gst, and discount
                const proportion = restaurantItemTotal / itemTotal;
                const restaurantDeliveryCharge = deliveryCharges * proportion;
                const restaurantDiscount = discount * proportion;
                const restaurantGST = (restaurantItemTotal + restaurantDeliveryCharge - restaurantDiscount) * 0.05;
                const restaurantTotal = restaurantItemTotal + restaurantDeliveryCharge - restaurantDiscount + restaurantGST;

                const orderItems = restaurantCart.items.map(item => ({
                    menu_item_id: item.menuItem.id,
                    quantity: item.quantity,
                    price: item.menuItem.price,
                }));

                // Create order with payment fields
                const { data, error } = await supabase
                    .from('orders')
                    .insert({
                        user_id: user.id,
                        restaurant_id: restaurantCart.restaurant.id,
                        status: paymentMethod === 'online' ? 'pending_payment' : 'pending',
                        total_amount: restaurantTotal,
                        order_mode: orderMode,
                        delivery_charge: restaurantDeliveryCharge,
                        delivery_address: orderMode === 'delivery' ? deliveryAddress : null,
                        delivery_phone: orderMode === 'delivery' ? phoneNumber : null,
                        table_number: orderMode === 'dine-in' ? tableNumber : null,
                        notes: notes || null,
                        payment_status: 'pending',
                        payment_method: paymentMethod
                    })
                    .select()
                    .single();

                if (error) throw error;

                // Create order items
                const orderItemsData = orderItems.map(item => ({
                    order_id: data.id,
                    menu_item_id: item.menu_item_id,
                    quantity: item.quantity,
                    unit_price: item.price,
                    total_price: item.price * item.quantity,
                }));

                const { error: itemsError } = await supabase
                    .from('order_items')
                    .insert(orderItemsData);

                if (itemsError) throw itemsError;

                return data;
            });

            const createdOrdersList = await Promise.all(orderPromises);

            if (paymentMethod === 'online') {
                const options = {
                    description: 'Order Payment',
                    image: 'https://i.imgur.com/3g7nmJC.png',
                    currency: 'INR',
                    key: 'rzp_test_NgwEwXk1hnhpL6', // Hardcoded as requested
                    amount: Math.round(grandTotal * 100),
                    name: 'MenuCraft',
                    prefill: {
                        email: user.email,
                        contact: phoneNumber,
                        name: user.user_metadata?.full_name || ''
                    },
                    theme: { color: '#16a34a' }
                };

                setCreatedOrders(createdOrdersList);
                setRazorpayOptions(options);
                setShowRazorpay(true);
                setLoading(false);
                return;
            }

            // Clear cart and show success
            clearCart();

            Alert.alert(
                '🎉 Order Placed!',
                orderMode === 'dine-in'
                    ? 'Your order has been sent to the restaurant. Please proceed to your table.'
                    : `Your order has been placed successfully! Total: ₹${grandTotal.toFixed(0)}`,
                [
                    {
                        text: 'View Orders',
                        onPress: () => router.replace('/orders'),
                    },
                ]
            );
        } catch (error) {
            console.error('Error placing order:', error);
            Alert.alert('Error', 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const subtotal = getTotal();
    const deliveryCharges = getTotalDeliveryCharges();
    const discount = getDiscount();
    const gst = (subtotal + deliveryCharges - discount) * 0.05;
    const grandTotal = subtotal + deliveryCharges - discount + gst;

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-gray-50"
        >
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 200 }}>
                {/* Order Mode Badge */}
                <View className="mb-4">
                    <View className={`self-start px-4 py-2 rounded-full ${orderMode === 'dine-in' ? 'bg-orange-500' : 'bg-green-600'}`}>
                        <Text className="text-white font-bold">
                            {orderMode === 'dine-in' ? '🍽️ DINE-IN ORDER' : '🛵 DELIVERY ORDER'}
                        </Text>
                    </View>
                </View>

                {/* Delivery Address (Delivery Mode) */}
                {orderMode === 'delivery' && (
                    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                        <Text className="text-lg font-bold text-gray-900 mb-3">📍 Delivery Address</Text>
                        <TextInput
                            className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-base mb-3"
                            placeholder="Enter your delivery address"
                            value={deliveryAddress}
                            onChangeText={setDeliveryAddress}
                            multiline
                            numberOfLines={3}
                        />
                        <TouchableOpacity
                            onPress={() => router.push('/address/manual')}
                            className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2"
                        >
                            <Text className="text-blue-600 text-center font-semibold">
                                📍 Use Current Location
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Table Number (Dine-In Mode) */}
                {orderMode === 'dine-in' && (
                    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                        <Text className="text-lg font-bold text-gray-900 mb-3">🪑 Table Number (Optional)</Text>
                        <TextInput
                            className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="Enter table number"
                            value={tableNumber}
                            onChangeText={setTableNumber}
                            keyboardType="number-pad"
                        />
                    </View>
                )}

                {/* Contact Information */}
                <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-3">📱 Contact Number</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="Enter your phone number"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                        maxLength={10}
                    />
                </View>

                {/* Order Notes */}
                <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-3">📝 Order Notes (Optional)</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-base"
                        placeholder="Any special instructions?"
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Payment Method (Delivery Mode) */}
                {orderMode === 'delivery' && (
                    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                        <Text className="text-lg font-bold text-gray-900 mb-3">💳 Payment Method</Text>
                        <TouchableOpacity
                            onPress={() => setPaymentMethod('online')}
                            className={`flex-row items-center justify-between p-4 rounded-lg mb-2 ${paymentMethod === 'online' ? 'bg-green-50 border-2 border-green-600' : 'bg-gray-50 border border-gray-300'}`}
                        >
                            <View className="flex-row items-center">
                                <Text className="text-2xl mr-3">💳</Text>
                                <View>
                                    <Text className="font-bold text-gray-900">Pay Online</Text>
                                    <Text className="text-xs text-gray-600">UPI, Cards, Wallets</Text>
                                </View>
                            </View>
                            {paymentMethod === 'online' && <Text className="text-green-600 text-xl">✓</Text>}
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setPaymentMethod('cash')}
                            className={`flex-row items-center justify-between p-4 rounded-lg ${paymentMethod === 'cash' ? 'bg-green-50 border-2 border-green-600' : 'bg-gray-50 border border-gray-300'}`}
                        >
                            <View className="flex-row items-center">
                                <Text className="text-2xl mr-3">💵</Text>
                                <View>
                                    <Text className="font-bold text-gray-900">Cash on Delivery</Text>
                                    <Text className="text-xs text-gray-600">Pay when you receive</Text>
                                </View>
                            </View>
                            {paymentMethod === 'cash' && <Text className="text-green-600 text-xl">✓</Text>}
                        </TouchableOpacity>
                    </View>
                )}

                {/* Dine-In Payment Info */}
                {orderMode === 'dine-in' && (
                    <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                        <Text className="text-blue-900 font-bold mb-1">💡 Payment at Restaurant</Text>
                        <Text className="text-blue-800 text-sm">
                            You can pay at the restaurant counter after your meal.
                        </Text>
                    </View>
                )}

                {/* Restaurant Summary */}
                <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
                    <Text className="text-lg font-bold text-gray-900 mb-3">🍽️ Order Summary</Text>
                    {restaurantCarts.map((rc, index) => {
                        const restaurantTotal = rc.items.reduce(
                            (sum, item) => sum + (item.menuItem.price * item.quantity),
                            0
                        );
                        return (
                            <View key={rc.restaurant.id} className={`${index > 0 ? 'mt-3 pt-3 border-t border-gray-200' : ''}`}>
                                <Text className="font-bold text-gray-900">{rc.restaurant.name}</Text>
                                <Text className="text-sm text-gray-600">
                                    {rc.items.length} item(s) • ₹{restaurantTotal.toFixed(0)}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            {/* Bill Summary Footer */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
                <View className="mb-4">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-600">Item Total</Text>
                        <Text className="text-gray-900 font-semibold">₹{subtotal.toFixed(0)}</Text>
                    </View>
                    {orderMode === 'delivery' && (
                        <View className="flex-row justify-between mb-2">
                            <Text className="text-gray-600">Delivery Charges</Text>
                            <Text className="text-gray-900 font-semibold">₹{deliveryCharges.toFixed(0)}</Text>
                        </View>
                    )}
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-600">GST (5%)</Text>
                        <Text className="text-gray-900 font-semibold">₹{gst.toFixed(0)}</Text>
                    </View>
                    {discount > 0 && (
                        <View className="flex-row justify-between mb-2">
                            <Text className="text-gray-600 font-bold">Discount</Text>
                            <Text className="text-red-600 font-bold">-₹{discount.toFixed(0)}</Text>
                        </View>
                    )}
                    <View className="flex-row justify-between pt-2 border-t border-gray-200">
                        <Text className="text-lg font-bold text-gray-900">Grand Total</Text>
                        <Text className="text-lg font-bold text-green-600">₹{grandTotal.toFixed(0)}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={handlePlaceOrder}
                    disabled={loading}
                    className={`${loading ? 'bg-gray-400' : 'bg-green-600'} py-4 rounded-lg items-center`}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-lg">
                            {orderMode === 'dine-in' ? 'Place Order' : `Pay ₹${grandTotal.toFixed(0)}`}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {showRazorpay && (
                <RazorpayWebView
                    visible={showRazorpay}
                    options={razorpayOptions}
                    onSuccess={async (data) => {
                        setShowRazorpay(false);
                        setLoading(true);
                        try {
                            const { error: updateError } = await supabase
                                .from('orders')
                                .update({
                                    payment_status: 'paid',
                                    payment_id: data.razorpay_payment_id,
                                    status: 'pending' // Active for restaurant
                                })
                                .in('id', createdOrders.map(o => o.id));

                            if (updateError) throw updateError;

                            // Clear cart and show success
                            clearCart();
                            Alert.alert('🎉 Order Placed!', 'Your order has been placed successfully!');
                            router.replace('/orders');
                        } catch (err) {
                            console.error('Error updating order after payment:', err);
                            Alert.alert('Error', 'Payment was successful but we failed to update your order. Please contact support.');
                        } finally {
                            setLoading(false);
                        }
                    }}
                    onFailure={async (err) => {
                        console.error('Payment failure:', err);
                        setShowRazorpay(false);
                        setLoading(true);
                        try {
                            await supabase.from('orders').delete().in('id', createdOrders.map(o => o.id));
                            Alert.alert('Payment Failed', 'Your payment was not successful. The order has been cancelled.');
                        } finally {
                            setLoading(false);
                        }
                    }}
                    onClose={async () => {
                        setShowRazorpay(false);
                        setLoading(true);
                        try {
                            await supabase.from('orders').delete().in('id', createdOrders.map(o => o.id));
                            Alert.alert('Cancelled', 'Payment was cancelled. Order removed.');
                        } finally {
                            setLoading(false);
                        }
                    }}
                />
            )}
        </KeyboardAvoidingView>
    );
}
