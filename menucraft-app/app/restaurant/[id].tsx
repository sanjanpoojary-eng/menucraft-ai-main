import { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    SectionList,
    TextInput,
    Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    fetchRestaurantById,
    fetchMenuCategories,
    fetchMenuItemsByCategory,
} from '../../lib/api';
import { Restaurant, MenuCategory, MenuItem } from '../../lib/types';
import { useCartStore } from '../../store/cartStore';
import { FloatingCartBar } from '../../components/FloatingCartBar';

interface MenuSection {
    title: string;
    data: MenuItem[];
    category: MenuCategory;
}

export default function RestaurantDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const addItem = useCartStore(state => state.addItem);

    const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
    const [menuSections, setMenuSections] = useState<MenuSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadRestaurantData();
    }, [id]);

    const loadRestaurantData = async () => {
        try {
            const restaurantData = await fetchRestaurantById(id!);
            setRestaurant(restaurantData);

            if (restaurantData) {
                const categories = await fetchMenuCategories(restaurantData.id);

                const sections = await Promise.all(
                    categories.map(async (category) => {
                        const items = await fetchMenuItemsByCategory(category.id);
                        return {
                            title: category.name,
                            data: items,
                            category,
                        };
                    })
                );

                setMenuSections(sections.filter(section => section.data.length > 0));
            }
        } catch (error) {
            console.error('Error loading restaurant:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (item: MenuItem, category: MenuCategory) => {
        if (restaurant) {
            const success = await addItem(item, restaurant, category);
            if (!success) {
                Alert.alert(
                    'Different Restaurant',
                    'In dine-in mode, you can only order from one restaurant. Please clear your cart first.',
                    [{ text: 'OK' }]
                );
            }
        }
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#ef4444" />
                <Text className="mt-4 text-gray-600">Loading menu...</Text>
            </View>
        );
    }

    if (!restaurant) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <Text className="text-gray-600 text-lg">Restaurant not found</Text>
            </View>
        );
    }

    const renderMenuItem = (item: MenuItem, category: MenuCategory) => (
        <View
            key={item.id}
            className="bg-white mb-3 p-4 flex-row border-b border-gray-100"
        >
            <View className="flex-1 pr-3">
                <View className="flex-row items-center mb-1">
                    {item.is_vegetarian && (
                        <View className="w-4 h-4 border-2 border-green-600 items-center justify-center mr-2">
                            <View className="w-2 h-2 rounded-full bg-green-600" />
                        </View>
                    )}
                    {!item.is_vegetarian && (
                        <View className="w-4 h-4 border-2 border-red-600 items-center justify-center mr-2">
                            <View className="w-2 h-2 rounded-full bg-red-600" />
                        </View>
                    )}
                    <Text className="text-base font-semibold text-gray-900 flex-1">
                        {item.name}
                    </Text>
                </View>

                <View className="flex-row items-center mb-2">
                    <Text className="text-base font-bold text-gray-900">₹{item.price.toFixed(0)}</Text>
                    <Text className="text-xs text-gray-400 line-through ml-2">₹{(item.price * 1.3).toFixed(0)}</Text>
                </View>

                {item.description && (
                    <Text className="text-sm text-gray-600 mb-2" numberOfLines={2}>
                        {item.description}
                    </Text>
                )}

                {item.spice_level && item.spice_level > 0 && (
                    <Text className="text-xs text-orange-500">
                        {'🌶️'.repeat(item.spice_level)}
                    </Text>
                )}
            </View>

            <View className="items-center">
                {item.image_url ? (
                    <Image
                        source={{ uri: item.image_url }}
                        className="w-28 h-28 rounded-xl mb-2"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="w-28 h-28 rounded-xl bg-gray-100 items-center justify-center mb-2">
                        <Text className="text-4xl">🍽️</Text>
                    </View>
                )}

                <TouchableOpacity
                    onPress={() => handleAddToCart(item, category)}
                    className="bg-white border-2 border-green-600 rounded-lg px-6 py-2 shadow-sm"
                >
                    <Text className="text-green-600 font-bold text-sm">ADD</Text>
                </TouchableOpacity>

                {item.preparation_time && (
                    <Text className="text-xs text-gray-400 mt-1">Customizable</Text>
                )}
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-white">
            <SectionList
                sections={menuSections}
                keyExtractor={(item) => item.id}
                renderItem={({ item, section }) => renderMenuItem(item, section.category)}
                renderSectionHeader={({ section }) => (
                    <View className="bg-gray-50 px-4 py-3">
                        <Text className="text-base font-bold text-gray-900">{section.title}</Text>
                        {section.category.description && (
                            <Text className="text-sm text-gray-600 mt-1">
                                {section.category.description}
                            </Text>
                        )}
                    </View>
                )}
                ListHeaderComponent={
                    <View>
                        {/* Restaurant Header Card */}
                        <View className="bg-white p-4 border-b border-gray-200">
                            <View className="flex-row items-start mb-2">
                                <View className="bg-orange-100 px-2 py-1 rounded mr-2">
                                    <Text className="text-orange-600 text-xs font-bold">🏆 Best In Newcomers</Text>
                                </View>
                                <View className="bg-blue-100 px-2 py-1 rounded">
                                    <Text className="text-blue-600 text-xs font-bold">✓ Menucraft Seal</Text>
                                </View>
                            </View>

                            <Text className="text-2xl font-bold text-gray-900 mb-1">
                                {restaurant.name}
                            </Text>

                            <View className="flex-row items-center mb-2">
                                {restaurant.rating && (
                                    <View className="bg-green-600 px-2 py-1 rounded flex-row items-center mr-2">
                                        <Text className="text-white text-sm font-bold">⭐ {restaurant.rating.toFixed(1)}</Text>
                                    </View>
                                )}
                                <Text className="text-gray-600 text-sm">30-35 mins • 4.8 km</Text>
                            </View>

                            {restaurant.cuisine_type && (
                                <Text className="text-sm text-gray-600 mb-3">{restaurant.cuisine_type}</Text>
                            )}

                            {/* Offer Banner */}
                            <View className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex-row items-center">
                                <Text className="text-orange-600 text-sm font-semibold flex-1">
                                    🎉 Free delivery on orders above ₹199
                                </Text>
                            </View>
                        </View>

                        {/* Offer Card */}
                        <View className="bg-pink-50 mx-4 my-3 rounded-xl p-4 flex-row items-center">
                            <View className="bg-orange-500 w-12 h-12 rounded-full items-center justify-center mr-3">
                                <Text className="text-white text-xs font-bold">DEAL</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-gray-900 font-bold mb-1">Items at ₹119</Text>
                                <Text className="text-gray-600 text-xs">ON SELECT ITEMS</Text>
                            </View>
                            <Text className="text-orange-600 text-lg font-bold">2/5</Text>
                        </View>

                        {/* Menu Header */}
                        <View className="border-y border-gray-200 py-3 items-center">
                            <Text className="text-gray-400 text-sm tracking-widest">— MENU —</Text>
                        </View>

                        {/* Search Bar */}
                        <View className="px-4 py-3 bg-gray-50">
                            <View className="flex-row items-center bg-white border border-gray-300 rounded-lg px-4 py-3">
                                <TextInput
                                    className="flex-1 text-base"
                                    placeholder="Search for dishes"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholderTextColor="#9ca3af"
                                />
                                <Text className="text-xl ml-2">🔍</Text>
                                <Text className="text-xl ml-2">🎤</Text>
                            </View>
                        </View>

                        {/* Filter Pills */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            className="px-4 py-3 bg-white border-b border-gray-100"
                        >
                            <TouchableOpacity className="flex-row items-center border border-gray-300 rounded-full px-4 py-2 mr-2">
                                <View className="w-4 h-4 border-2 border-green-600 items-center justify-center mr-2">
                                    <View className="w-2 h-2 rounded-full bg-green-600" />
                                </View>
                                <Text className="text-sm">Veg</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="flex-row items-center border border-gray-300 rounded-full px-4 py-2 mr-2">
                                <View className="w-4 h-4 border-2 border-red-600 items-center justify-center mr-2">
                                    <View className="w-2 h-2 rounded-full bg-red-600" />
                                </View>
                                <Text className="text-sm">Non-Veg</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="border border-gray-300 rounded-full px-4 py-2 mr-2">
                                <Text className="text-sm">Ratings 4.0+</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="border border-gray-300 rounded-full px-4 py-2 mr-2">
                                <Text className="text-sm">Offer</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="border border-gray-300 rounded-full px-4 py-2">
                                <Text className="text-sm">Bestseller</Text>
                            </TouchableOpacity>
                        </ScrollView>

                        {/* Top Picks Header */}
                        <View className="px-4 py-4 bg-white">
                            <Text className="text-lg font-bold text-gray-900">Top Picks</Text>
                        </View>
                    </View>
                }
                stickySectionHeadersEnabled={true}
                ListEmptyComponent={
                    <View className="items-center justify-center py-20">
                        <Text className="text-6xl mb-4">📋</Text>
                        <Text className="text-gray-600 text-lg">No menu items available</Text>
                    </View>
                }
            />
            <FloatingCartBar />
        </View>
    );
}
