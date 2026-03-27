import { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { fetchUserOrders } from '../../lib/api';
import { Order } from '../../lib/types';
import { FloatingCartBar } from '../../components/FloatingCartBar';

export default function OrdersScreen() {
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'dine-in' | 'delivery'>('delivery');

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user) {
            loadOrders(user.id);
        } else {
            setLoading(false);
        }
    };

    const loadOrders = async (userId: string) => {
        try {
            const data = await fetchUserOrders(userId);
            setOrders(data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        if (user) {
            setRefreshing(true);
            loadOrders(user.id);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: { [key: string]: { bg: string, text: string } } = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
            confirmed: { bg: 'bg-blue-100', text: 'text-blue-700' },
            preparing: { bg: 'bg-purple-100', text: 'text-purple-700' },
            ready: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
            completed: { bg: 'bg-green-100', text: 'text-green-700' },
            delivered: { bg: 'bg-green-100', text: 'text-green-700' },
            cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
            rejected: { bg: 'bg-red-100', text: 'text-red-700' },
        };
        return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
    };

    const getStatusEmoji = (status: string) => {
        const emojis: { [key: string]: string } = {
            pending: '⏳',
            confirmed: '✅',
            preparing: '👨‍🍳',
            ready: '🔔',
            completed: '✅',
            delivered: '📦',
            cancelled: '❌',
            rejected: '❌',
        };
        return emojis[status] || '📋';
    };

    const filteredOrders = orders.filter(order => order.order_mode === activeTab);

    const renderOrder = ({ item }: { item: Order }) => (
        <View className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden border border-gray-100">
            {/* Restaurant Info Header */}
            <View className="px-4 py-3 bg-gray-50 flex-row justify-between items-center border-b border-gray-100">
                <View>
                    <Text className="text-base font-bold text-gray-900" numberOfLines={1}>
                        {item.restaurants?.name || 'Restaurant'}
                    </Text>
                    <Text className="text-xs text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                <View className={`px-3 py-1 rounded-full ${getStatusColor(item.status).bg}`}>
                    <Text className={`text-xs font-bold ${getStatusColor(item.status).text}`}>
                        {getStatusEmoji(item.status)} {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            {/* Order Mode Info */}
            <View className="px-4 py-2 bg-orange-50 flex-row items-center">
                <Text className="text-xs font-semibold text-orange-700 mr-2">
                    {item.order_mode === 'dine-in' ? '🍽️ DINE-IN' : '🚚 DELIVERY'}
                </Text>
                {item.order_mode === 'dine-in' && item.table_number && (
                    <Text className="text-xs text-orange-600 bg-orange-100 px-2 py-0.5 rounded">
                        Table: {item.table_number}
                    </Text>
                )}
            </View>

            {/* Items List */}
            <View className="p-4">
                {item.order_items?.map((orderItem, index) => (
                    <View key={index} className="flex-row justify-between items-center mb-2">
                        <View className="flex-row items-center flex-1">
                            <View className="w-5 h-5 bg-gray-100 rounded items-center justify-center mr-2">
                                <Text className="text-xs font-bold text-gray-600">{orderItem.quantity}x</Text>
                            </View>
                            <Text className="text-sm text-gray-700 flex-1" numberOfLines={1}>
                                {orderItem.menu_items?.name || 'Menu Item'}
                            </Text>
                        </View>
                        <Text className="text-sm font-medium text-gray-900">
                            ₹{(orderItem.unit_price * orderItem.quantity).toFixed(0)}
                        </Text>
                    </View>
                ))}

                <View className="border-t border-gray-100 mt-3 pt-3 flex-row justify-between items-center">
                    <View className="flex-1">
                        <Text className="text-xs text-gray-500">Total Amount</Text>
                        <View className="flex-row items-center">
                            <Text className="text-lg font-bold text-orange-600 mr-2">₹{item.total_amount.toFixed(0)}</Text>
                            {item.payment_status === 'paid' && (
                                <View className="bg-green-100 px-2 py-0.5 rounded">
                                    <Text className="text-[10px] font-bold text-green-700">PAID</Text>
                                </View>
                            )}
                            {item.payment_method === 'online' && item.payment_status !== 'paid' && (
                                <View className="bg-yellow-100 px-2 py-0.5 rounded">
                                    <Text className="text-[10px] font-bold text-yellow-700">PENDING</Text>
                                </View>
                            )}
                        </View>
                    </View>
                    <TouchableOpacity
                        onPress={() => Alert.alert('Order Details', 'Full order tracking coming soon!')}
                        className="bg-orange-500 px-4 py-2 rounded-lg"
                    >
                        <Text className="text-white font-bold text-sm">View Details</Text>
                    </TouchableOpacity>
                </View>

                {item.order_mode === 'delivery' && item.delivery_address && (
                    <View className="mt-3 bg-blue-50 p-2 rounded-lg flex-row items-start">
                        <Text className="text-sm mr-2">📍</Text>
                        <Text className="text-xs text-blue-700 flex-1" numberOfLines={1}>
                            {item.delivery_address}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#f97316" />
                <Text className="mt-4 text-gray-600 font-medium">Loading your orders...</Text>
            </View>
        );
    }

    if (!user) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50 px-6">
                <View className="w-20 h-20 bg-orange-100 rounded-full items-center justify-center mb-6">
                    <Text className="text-5xl">🔒</Text>
                </View>
                <Text className="text-gray-900 text-xl font-bold mb-2">Login Required</Text>
                <Text className="text-gray-500 text-sm text-center mb-8">
                    Please login to view your order history and track active orders.
                </Text>
                <TouchableOpacity
                    onPress={() => router.push('/auth/login')}
                    className="bg-orange-500 px-8 py-3 rounded-xl w-full"
                >
                    <Text className="text-white font-bold text-center text-lg">Login / Sign Up</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header Tabs */}
            <View className="bg-white pt-2 px-4 shadow-sm z-10">
                <View className="flex-row bg-gray-100 rounded-xl p-1 mb-4">
                    <TouchableOpacity
                        onPress={() => setActiveTab('delivery')}
                        className={`flex-1 py-3 rounded-lg flex-row items-center justify-center ${activeTab === 'delivery' ? 'bg-white shadow-sm' : ''}`}
                    >
                        <Text className={`text-sm font-bold ml-2 ${activeTab === 'delivery' ? 'text-orange-600' : 'text-gray-500'}`}>
                            🚚 Delivery
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setActiveTab('dine-in')}
                        className={`flex-1 py-3 rounded-lg flex-row items-center justify-center ${activeTab === 'dine-in' ? 'bg-white shadow-sm' : ''}`}
                    >
                        <Text className={`text-sm font-bold ml-2 ${activeTab === 'dine-in' ? 'text-orange-600' : 'text-gray-500'}`}>
                            🍽️ Dine-In
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={filteredOrders}
                renderItem={renderOrder}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#f97316"
                    />
                }
                ListEmptyComponent={
                    <View className="items-center justify-center py-20">
                        <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
                            <Text className="text-5xl">{activeTab === 'delivery' ? '📦' : '🍽️'}</Text>
                        </View>
                        <Text className="text-gray-900 text-lg font-bold">No {activeTab === 'delivery' ? 'Delivery' : 'Dine-In'} orders yet</Text>
                        <Text className="text-gray-500 text-sm mt-2 mb-8 text-center px-10">
                            Looks like you haven't placed any {activeTab === 'delivery' ? 'delivery' : 'dine-in'} orders yet.
                        </Text>
                        <TouchableOpacity
                            onPress={() => router.push('/')}
                            className="bg-orange-500 px-6 py-3 rounded-xl"
                        >
                            <Text className="text-white font-bold">Browse Restaurants</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
            <FloatingCartBar />
        </View>
    );
}
