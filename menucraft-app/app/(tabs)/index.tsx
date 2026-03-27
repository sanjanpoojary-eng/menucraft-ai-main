import { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    Image,
    RefreshControl,
    ActivityIndicator,
    ScrollView,
    Dimensions,
    Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { fetchRestaurants, fetchBanners, fetchOffers, fetchAdvertisements, searchMenuItems } from '../../lib/api';
import { Restaurant } from '../../lib/types';
import { useLocationStore } from '../../store/locationStore';
import { useCartStore } from '../../store/cartStore';
import { FloatingCartBar } from '../../components/FloatingCartBar';

const { width } = Dimensions.get('window');

const CATEGORIES = [
    { id: '1', name: 'Biryani', emoji: '🍛' },
    { id: '2', name: 'Pizza', emoji: '🍕' },
    { id: '3', name: 'Burger', emoji: '🍔' },
    { id: '4', name: 'Chinese', emoji: '🥡' },
    { id: '5', name: 'Desserts', emoji: '🍰' },
    { id: '6', name: 'Beverages', emoji: '🥤' },
    { id: '7', name: 'North Indian', emoji: '🍛' },
    { id: '8', name: 'South Indian', emoji: '🥘' },
];

const SORT_OPTIONS = [
    { id: 'relevance', label: 'Relevance' },
    { id: 'rating', label: 'Rating: High to Low' },
    { id: 'delivery_time', label: 'Delivery Time' },
    { id: 'cost_low', label: 'Cost: Low to High' },
    { id: 'cost_high', label: 'Cost: High to Low' },
];

export default function RestaurantsScreen() {
    const router = useRouter();
    const { address, permissionGranted, requestPermission, loadSavedAddress } = useLocationStore();
    const { orderMode, setOrderMode } = useCartStore();

    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
    const [banners, setBanners] = useState<any[]>([]);
    const [offers, setOffers] = useState<any[]>([]);
    const [menuItems, setMenuItems] = useState<any[]>([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showPermissionBanner, setShowPermissionBanner] = useState(false);
    const [searchingItems, setSearchingItems] = useState(false);

    // Filter states
    const [showSortModal, setShowSortModal] = useState(false);
    const [selectedSort, setSelectedSort] = useState('relevance');
    const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
    const [minRating, setMinRating] = useState<number | null>(null);

    useEffect(() => {
        loadSavedAddress();
        checkPermission();
        loadData();
    }, []);

    const checkPermission = async () => {
        if (permissionGranted === null || permissionGranted === false) {
            setShowPermissionBanner(true);
        }
    };

    const handleGrantPermission = async () => {
        const granted = await requestPermission();
        if (granted) {
            setShowPermissionBanner(false);
        }
    };

    const loadData = async () => {
        try {
            const [restaurantsData, bannersData, offersData, adsData] = await Promise.all([
                fetchRestaurants(),
                fetchBanners(),
                fetchOffers(),
                fetchAdvertisements(),
            ]);
            setRestaurants(restaurantsData);
            setFilteredRestaurants(restaurantsData);
            // Combine banners and advertisements for carousel
            setBanners([...bannersData, ...adsData]);
            setOffers(offersData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Search functionality - searches both restaurants and menu items
    useEffect(() => {
        const performSearch = async () => {
            if (searchQuery.trim() === '') {
                setFilteredRestaurants(applyFilters(restaurants));
                setMenuItems([]);
                return;
            }

            // Search restaurants
            const filteredRests = restaurants.filter(
                (restaurant) =>
                    restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    restaurant.cuisine_type?.toLowerCase().includes(searchQuery.toLowerCase())
            );

            // Search menu items
            setSearchingItems(true);
            try {
                const items = await searchMenuItems(searchQuery);
                setMenuItems(items);
            } catch (error) {
                console.error('Error searching menu items:', error);
            } finally {
                setSearchingItems(false);
            }

            setFilteredRestaurants(applyFilters(filteredRests));
        };

        const debounce = setTimeout(performSearch, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery, restaurants, selectedCuisine, minRating, selectedSort]);

    const applyFilters = (rests: Restaurant[]) => {
        let filtered = [...rests];

        // Cuisine filter
        if (selectedCuisine) {
            filtered = filtered.filter(r =>
                r.cuisine_type?.toLowerCase().includes(selectedCuisine.toLowerCase())
            );
        }

        // Rating filter
        if (minRating) {
            filtered = filtered.filter(r => (r.rating || 0) >= minRating);
        }

        // Sorting
        switch (selectedSort) {
            case 'rating':
                filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'cost_low':
                filtered.sort((a, b) => (a.average_cost || 0) - (b.average_cost || 0));
                break;
            case 'cost_high':
                filtered.sort((a, b) => (b.average_cost || 0) - (a.average_cost || 0));
                break;
            default:
                // Relevance - keep original order
                break;
        }

        return filtered;
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const handleCategoryPress = (category: typeof CATEGORIES[0]) => {
        if (selectedCuisine === category.name) {
            setSelectedCuisine(null);
        } else {
            setSelectedCuisine(category.name);
        }
    };

    const handleSortSelect = (sortId: string) => {
        setSelectedSort(sortId);
        setShowSortModal(false);
    };

    const renderBanner = ({ item }: { item: any }) => (
        <TouchableOpacity
            className="mr-3 rounded-2xl overflow-hidden"
            style={{ width: width - 80 }}
        >
            <Image
                source={{ uri: item.image_url || 'https://rosepng.com/wp-content/uploads/2024/09/s11728_chicken_biryani_isolated_on_white_background_da1c56d4-0b9e-493f-bb41-c2277115512d_0-photoroom.png' }}
                className="w-full h-48 rounded-2xl"
                resizeMode="cover"
            />
            {item.title && (
                <View className="absolute bottom-0 left-0 right-0 bg-black/50 p-4">
                    <Text className="text-white text-lg font-bold">{item.title}</Text>
                    {item.description && (
                        <Text className="text-white text-sm">{item.description}</Text>
                    )}
                </View>
            )}
        </TouchableOpacity>
    );

    const renderOffer = ({ item }: { item: any }) => (
        <View className="bg-orange-100 rounded-xl p-4 mr-3 w-32">
            <Text className="text-3xl mb-2">{item.discount_percentage ? `${item.discount_percentage}%` : '🎁'}</Text>
            <Text className="text-xs font-semibold" numberOfLines={2}>
                {item.title || `${item.discount_percentage}% OFF`}
            </Text>
            {item.description && (
                <Text className="text-xs text-gray-600 mt-1" numberOfLines={1}>
                    {item.description}
                </Text>
            )}
        </View>
    );

    const renderCategory = ({ item }: { item: typeof CATEGORIES[0] }) => {
        const isSelected = selectedCuisine === item.name;
        return (
            <TouchableOpacity
                className="items-center mr-4"
                onPress={() => handleCategoryPress(item)}
            >
                <View className={`w-16 h-16 rounded-full items-center justify-center mb-2 ${isSelected ? 'bg-orange-500' : 'bg-gray-100'}`}>
                    <Text className="text-3xl">{item.emoji}</Text>
                </View>
                <Text className={`text-xs text-center ${isSelected ? 'text-orange-600 font-bold' : 'text-gray-700'}`}>
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderMenuItem = ({ item }: { item: any }) => {
        const restaurant = item.menu_categories?.restaurants;
        return (
            <TouchableOpacity
                className="bg-white rounded-xl mb-3 p-3 flex-row shadow-sm"
                onPress={() => router.push(`/menu-item/${item.id}`)}
            >
                <Image
                    source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop' }}
                    className="w-20 h-20 rounded-lg"
                    resizeMode="cover"
                />
                <View className="flex-1 ml-3">
                    <Text className="text-sm font-bold text-gray-900" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-xs text-gray-600 mt-1" numberOfLines={1}>
                        {restaurant?.name || 'Restaurant'}
                    </Text>
                    <View className="flex-row items-center justify-between mt-2">
                        <Text className="text-green-600 font-bold">₹{item.price}</Text>
                        {item.rating && (
                            <View className="bg-green-600 px-2 py-0.5 rounded flex-row items-center">
                                <Text className="text-white text-xs font-bold">⭐ {item.rating.toFixed(1)}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderRestaurantCard = ({ item }: { item: Restaurant }) => (
        <TouchableOpacity
            className="bg-white rounded-2xl mb-4 overflow-hidden shadow-sm"
            onPress={() => router.push(`/restaurant/${item.id}`)}
            activeOpacity={0.9}
        >
            <View className="relative">
                {item.image_url ? (
                    <Image
                        source={{ uri: item.image_url }}
                        className="w-full h-44"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="w-full h-44 bg-gray-200 items-center justify-center">
                        <Text className="text-5xl">🍽️</Text>
                    </View>
                )}

                {/* Dynamic Offer Badge from offers data */}
                {offers.length > 0 && (
                    <View className="absolute bottom-2 left-2 bg-white px-3 py-1 rounded-lg">
                        <Text className="text-xs font-bold text-orange-600">
                            {offers[0].discount_percentage}% OFF
                        </Text>
                    </View>
                )}
            </View>

            <View className="p-4">
                <Text className="text-lg font-bold text-gray-900 mb-1">{item.name}</Text>

                <View className="flex-row items-center mb-2">
                    {item.rating && (
                        <>
                            <View className="bg-green-600 px-2 py-0.5 rounded flex-row items-center mr-2">
                                <Text className="text-white text-xs font-bold">⭐ {item.rating.toFixed(1)}</Text>
                            </View>
                            <Text className="text-gray-500 text-xs">• 30-35 mins</Text>
                        </>
                    )}
                </View>

                {item.cuisine_type && (
                    <Text className="text-sm text-gray-600 mb-1">{item.cuisine_type}</Text>
                )}

                {item.address && (
                    <Text className="text-xs text-gray-500" numberOfLines={1}>
                        {item.address} • 2.5 km
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#ef4444" />
                <Text className="mt-4 text-gray-600">Loading restaurants...</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header with Location */}
            <View className="bg-white px-4 pt-3 pb-2 border-b border-gray-200">
                {/* Mode Toggle and QR Scanner */}
                <View className="flex-row items-center justify-between mb-3">
                    <TouchableOpacity className="flex-row items-center">
                        <Text className="text-base font-bold text-gray-900 mr-1">🏠 Home</Text>
                        <Text className="text-gray-400">▼</Text>
                    </TouchableOpacity>

                    <View className="flex-row items-center">
                        {/* QR Scanner Button (Dine-In Mode) */}
                        {orderMode === 'dine-in' && (
                            <TouchableOpacity
                                onPress={() => router.push('/qr-scanner')}
                                className="bg-orange-500 px-3 py-2 rounded-lg mr-2"
                            >
                                <Text className="text-white text-xs font-bold">📷 SCAN QR</Text>
                            </TouchableOpacity>
                        )}

                        {/* Mode Toggle */}
                        <TouchableOpacity
                            onPress={() => setOrderMode(orderMode === 'dine-in' ? 'delivery' : 'dine-in')}
                            className={`px-3 py-2 rounded-lg ${orderMode === 'dine-in' ? 'bg-orange-500' : 'bg-green-600'}`}
                        >
                            <Text className="text-white text-xs font-bold">
                                {orderMode === 'dine-in' ? '🍽️ DINE-IN' : '🛵 DELIVERY'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text className="text-xs text-gray-600 mb-3" numberOfLines={1}>
                    {address || 'Select delivery location'}
                </Text>

                {/* Search Bar */}
                <View className="flex-row items-center bg-gray-100 rounded-lg px-4 py-3 mb-2">
                    <TextInput
                        className="flex-1 text-base"
                        placeholder="Search restaurants or dishes..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholderTextColor="#9ca3af"
                    />
                    <Text className="text-xl ml-2">🔍</Text>
                    {searchingItems && <ActivityIndicator size="small" color="#ef4444" className="ml-2" />}
                </View>
            </View>

            <FlatList
                data={menuItems.length > 0 ? [] : filteredRestaurants}
                renderItem={renderRestaurantCard}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#ef4444"
                    />
                }
                ListHeaderComponent={
                    <>
                        {/* Banners Carousel */}
                        {banners.length > 0 && (
                            <View className="mt-4">
                                <FlatList
                                    horizontal
                                    data={banners}
                                    renderItem={renderBanner}
                                    keyExtractor={(item) => item.id}
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={{ paddingHorizontal: 16 }}
                                    snapToInterval={width - 64}
                                    decelerationRate="fast"
                                />
                            </View>
                        )}

                        {/* Offer Cards */}
                        {offers.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="px-4 py-4"
                            >
                                {offers.map((offer) => (
                                    <View key={offer.id}>
                                        {renderOffer({ item: offer })}
                                    </View>
                                ))}
                            </ScrollView>
                        )}

                        {/* Categories */}
                        <View className="mb-4">
                            <Text className="px-4 text-base font-bold text-gray-900 mb-3">
                                WHAT'S ON YOUR MIND?
                            </Text>
                            <FlatList
                                horizontal
                                data={CATEGORIES}
                                renderItem={renderCategory}
                                keyExtractor={(item) => item.id}
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingHorizontal: 16 }}
                            />
                        </View>

                        {/* Filters */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            className="px-4 pb-3 border-b border-gray-200"
                        >
                            <TouchableOpacity
                                className="flex-row items-center bg-white border border-gray-300 rounded-full px-4 py-2 mr-2"
                                onPress={() => setShowSortModal(true)}
                            >
                                <Text className="text-sm mr-1">Sort by</Text>
                                <Text className="text-xs">▼</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className={`flex-row items-center border rounded-full px-4 py-2 mr-2 ${minRating === 4 ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300'}`}
                                onPress={() => setMinRating(minRating === 4 ? null : 4)}
                            >
                                <Text className={`text-sm ${minRating === 4 ? 'text-white' : 'text-gray-700'}`}>
                                    Ratings 4.0+
                                </Text>
                            </TouchableOpacity>
                            {selectedCuisine && (
                                <TouchableOpacity
                                    className="flex-row items-center bg-orange-500 border border-orange-500 rounded-full px-4 py-2 mr-2"
                                    onPress={() => setSelectedCuisine(null)}
                                >
                                    <Text className="text-sm text-white mr-1">{selectedCuisine}</Text>
                                    <Text className="text-white">✕</Text>
                                </TouchableOpacity>
                            )}
                        </ScrollView>

                        {/* Menu Items Search Results */}
                        {menuItems.length > 0 && (
                            <View className="px-4 pt-4">
                                <Text className="text-base font-bold text-gray-900 mb-3">
                                    Dishes matching "{searchQuery}"
                                </Text>
                                {menuItems.map((item) => (
                                    <View key={item.id}>{renderMenuItem({ item })}</View>
                                ))}
                                <View className="h-px bg-gray-200 my-4" />
                            </View>
                        )}

                        {menuItems.length === 0 && (
                            <Text className="px-4 pt-4 pb-2 text-base font-bold text-gray-900">
                                {searchQuery ? `Restaurants matching "${searchQuery}"` : `Top ${filteredRestaurants.length} restaurants to explore`}
                            </Text>
                        )}
                    </>
                }
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
                ListEmptyComponent={
                    <View className="items-center justify-center py-20">
                        <Text className="text-6xl mb-4">🔍</Text>
                        <Text className="text-gray-600 text-lg">No results found</Text>
                        <Text className="text-gray-500 text-sm mt-2">Try a different search term</Text>
                    </View>
                }
            />

            {/* Sort Modal */}
            <Modal
                visible={showSortModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowSortModal(false)}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 justify-end"
                    activeOpacity={1}
                    onPress={() => setShowSortModal(false)}
                >
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-lg font-bold text-gray-900 mb-4">Sort By</Text>
                        {SORT_OPTIONS.map((option) => (
                            <TouchableOpacity
                                key={option.id}
                                className={`py-4 border-b border-gray-200 ${selectedSort === option.id ? 'bg-orange-50' : ''}`}
                                onPress={() => handleSortSelect(option.id)}
                            >
                                <Text className={`text-base ${selectedSort === option.id ? 'text-orange-600 font-bold' : 'text-gray-700'}`}>
                                    {option.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Location Permission Banner */}
            {showPermissionBanner && (
                <View className="absolute bottom-0 left-0 right-0 bg-blue-500 p-4 flex-row items-center justify-between">
                    <View className="flex-1 mr-3">
                        <Text className="text-white font-semibold mb-1">📍 Location Permission is Off</Text>
                        <Text className="text-white text-xs">
                            Granting location permission will ensure accurate address and hassle free delivery
                        </Text>
                    </View>
                    <TouchableOpacity
                        onPress={handleGrantPermission}
                        className="bg-white px-4 py-2 rounded-lg"
                    >
                        <Text className="text-blue-500 font-bold text-sm">GRANT</Text>
                    </TouchableOpacity>
                </View>
            )}
            <FloatingCartBar />
        </View>
    );
}
