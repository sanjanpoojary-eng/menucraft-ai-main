import { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fetchMenuItemById } from '../../lib/api';
import { MenuItem } from '../../lib/types';
import { useCartStore } from '../../store/cartStore';
import { supabase } from '../../lib/supabase';

export default function MenuItemDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const addItem = useCartStore(state => state.addItem);

    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMenuItem();
    }, [id]);

    const loadMenuItem = async () => {
        try {
            const data = await fetchMenuItemById(id!);
            setMenuItem(data);
        } catch (error) {
            console.error('Error loading menu item:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async () => {
        if (!menuItem) return;

        try {
            // Fetch category and restaurant info
            const { data: category } = await supabase
                .from('menu_categories')
                .select('*, restaurants(*)')
                .eq('id', menuItem.category_id)
                .single();

            if (category && category.restaurants) {
                for (let i = 0; i < quantity; i++) {
                    addItem(menuItem, category.restaurants, category);
                }

                Alert.alert(
                    'Added to Cart',
                    `${quantity} x ${menuItem.name} added to cart`,
                    [
                        { text: 'Continue Shopping', onPress: () => router.back() },
                        { text: 'View Cart', onPress: () => router.push('/cart') },
                    ]
                );
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            Alert.alert('Error', 'Failed to add item to cart');
        }
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#ef4444" />
            </View>
        );
    }

    if (!menuItem) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <Text className="text-gray-600 text-lg">Item not found</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white">
            <ScrollView>
                {menuItem.image_url ? (
                    <Image
                        source={{ uri: menuItem.image_url }}
                        className="w-full h-80"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="w-full h-80 bg-gray-200 items-center justify-center">
                        <Text className="text-8xl">🍽️</Text>
                    </View>
                )}

                <View className="p-6">
                    <View className="flex-row items-center mb-3">
                        {menuItem.is_vegetarian && (
                            <View className="bg-green-100 px-3 py-1 rounded-full mr-2">
                                <Text className="text-green-700 text-xs font-semibold">🌱 Vegetarian</Text>
                            </View>
                        )}
                        {menuItem.is_vegan && (
                            <View className="bg-green-100 px-3 py-1 rounded-full mr-2">
                                <Text className="text-green-700 text-xs font-semibold">🥬 Vegan</Text>
                            </View>
                        )}
                    </View>

                    <Text className="text-3xl font-bold text-gray-900 mb-2">
                        {menuItem.name}
                    </Text>

                    <Text className="text-2xl font-bold text-primary-600 mb-4">
                        ₹{menuItem.price.toFixed(2)}
                    </Text>

                    {menuItem.description && (
                        <View className="mb-4">
                            <Text className="text-base text-gray-700 leading-6">
                                {menuItem.description}
                            </Text>
                        </View>
                    )}

                    <View className="border-t border-gray-200 pt-4 mb-4">
                        {menuItem.preparation_time && (
                            <View className="flex-row items-center mb-3">
                                <Text className="text-gray-600 text-base mr-2">⏱️ Preparation Time:</Text>
                                <Text className="text-gray-900 font-semibold">{menuItem.preparation_time} min</Text>
                            </View>
                        )}

                        {menuItem.spice_level && menuItem.spice_level > 0 && (
                            <View className="flex-row items-center mb-3">
                                <Text className="text-gray-600 text-base mr-2">🌶️ Spice Level:</Text>
                                <Text className="text-orange-500 font-semibold">
                                    {'🌶️'.repeat(menuItem.spice_level)}
                                </Text>
                            </View>
                        )}

                        {menuItem.calories && (
                            <View className="flex-row items-center mb-3">
                                <Text className="text-gray-600 text-base mr-2">🔥 Calories:</Text>
                                <Text className="text-gray-900 font-semibold">{menuItem.calories} kcal</Text>
                            </View>
                        )}

                        {menuItem.allergens && menuItem.allergens.length > 0 && (
                            <View className="mb-3">
                                <Text className="text-gray-600 text-base mb-2">⚠️ Allergens:</Text>
                                <View className="flex-row flex-wrap">
                                    {menuItem.allergens.map((allergen, index) => (
                                        <View key={index} className="bg-red-100 px-3 py-1 rounded-full mr-2 mb-2">
                                            <Text className="text-red-700 text-xs font-semibold">{allergen}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}
                    </View>

                    <View className="border-t border-gray-200 pt-4">
                        <Text className="text-lg font-semibold text-gray-900 mb-3">Quantity</Text>
                        <View className="flex-row items-center bg-gray-100 rounded-lg self-start">
                            <TouchableOpacity
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                className="px-6 py-3"
                            >
                                <Text className="text-2xl font-bold text-gray-700">−</Text>
                            </TouchableOpacity>

                            <Text className="px-6 py-3 font-bold text-xl text-gray-900">
                                {quantity}
                            </Text>

                            <TouchableOpacity
                                onPress={() => setQuantity(quantity + 1)}
                                className="px-6 py-3"
                            >
                                <Text className="text-2xl font-bold text-gray-700">+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <View className="border-t border-gray-200 p-4 bg-white">
                <TouchableOpacity
                    onPress={handleAddToCart}
                    className="bg-primary-600 py-4 rounded-lg items-center"
                    disabled={!menuItem.is_available}
                >
                    <Text className="text-white font-bold text-lg">
                        {menuItem.is_available
                            ? `Add to Cart • ₹${(menuItem.price * quantity).toFixed(2)}`
                            : 'Currently Unavailable'
                        }
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
