import { View, Text, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../store/cartStore';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function ModeSelectionScreen() {
    const router = useRouter();
    const { setOrderMode } = useCartStore();

    const handleDineIn = () => {
        setOrderMode('dine-in');
        router.push('/dine-in-options');
    };

    const handleDelivery = () => {
        setOrderMode('delivery');
        router.push('/(tabs)');
    };

    return (
        <View className="flex-1 bg-gray-50">
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section */}
                <View className="px-6 pt-20 pb-10">
                    <Text className="text-5xl font-bold text-gray-900 mb-3">
                        MenuCraft
                    </Text>
                    <Text className="text-xl text-gray-600 font-medium">
                        How would you like to order?
                    </Text>
                </View>

                {/* Cards Container */}
                <View className="px-6 pb-8">
                    {/* Dine-In Card */}
                    <TouchableOpacity
                        onPress={handleDineIn}
                        activeOpacity={0.9}
                        className="mb-6 rounded-3xl overflow-hidden shadow-2xl"
                        style={{
                            elevation: 10,
                            shadowColor: '#f97316',
                            shadowOffset: { width: 0, height: 8 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                        }}
                    >
                        <LinearGradient
                            colors={['#f97316', '#ea580c', '#c2410c']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            className="p-8"
                        >
                            {/* Icon Circle */}
                            <View className="bg-white/20 w-20 h-20 rounded-full items-center justify-center mb-6">
                                <Text className="text-5xl">🍽️</Text>
                            </View>

                            {/* Title */}
                            <Text className="text-4xl font-bold text-white mb-3">
                                DINE-IN
                            </Text>

                            {/* Subtitle */}
                            <Text className="text-white/90 text-lg mb-6 leading-6">
                                Order from your table at the restaurant
                            </Text>

                            {/* Features */}
                            <View className="space-y-3">
                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        Scan QR code or browse
                                    </Text>
                                </View>

                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        No delivery charges
                                    </Text>
                                </View>

                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        Pay at restaurant
                                    </Text>
                                </View>
                            </View>

                            {/* Arrow */}
                            <View className="mt-6 flex-row items-center justify-end">
                                <Text className="text-white font-bold text-lg mr-2">
                                    Get Started
                                </Text>
                                <Text className="text-white text-2xl">→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Delivery Card */}
                    <TouchableOpacity
                        onPress={handleDelivery}
                        activeOpacity={0.9}
                        className="rounded-3xl overflow-hidden shadow-2xl"
                        style={{
                            elevation: 10,
                            shadowColor: '#16a34a',
                            shadowOffset: { width: 0, height: 8 },
                            shadowOpacity: 0.3,
                            shadowRadius: 12,
                        }}
                    >
                        <LinearGradient
                            colors={['#16a34a', '#15803d', '#166534']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            className="p-8"
                        >
                            {/* Icon Circle */}
                            <View className="bg-white/20 w-20 h-20 rounded-full items-center justify-center mb-6">
                                <Text className="text-5xl">🛵</Text>
                            </View>

                            {/* Title */}
                            <Text className="text-4xl font-bold text-white mb-3">
                                DELIVERY
                            </Text>

                            {/* Subtitle */}
                            <Text className="text-white/90 text-lg mb-6 leading-6">
                                Get food delivered to your doorstep
                            </Text>

                            {/* Features */}
                            <View className="space-y-3">
                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        Order from multiple restaurants
                                    </Text>
                                </View>

                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        Track your order
                                    </Text>
                                </View>

                                <View className="flex-row items-center bg-white/10 rounded-xl p-3">
                                    <View className="bg-white/20 w-8 h-8 rounded-full items-center justify-center mr-3">
                                        <Text className="text-white font-bold">✓</Text>
                                    </View>
                                    <Text className="text-white font-medium flex-1">
                                        Contactless delivery
                                    </Text>
                                </View>
                            </View>

                            {/* Arrow */}
                            <View className="mt-6 flex-row items-center justify-end">
                                <Text className="text-white font-bold text-lg mr-2">
                                    Get Started
                                </Text>
                                <Text className="text-white text-2xl">→</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View className="px-6 pb-10 pt-4">
                    <View className="bg-white rounded-2xl p-6 shadow-sm">
                        <View className="flex-row items-center justify-center">
                            <Text className="text-gray-600 text-center text-sm">
                                Crafted with{' '}
                            </Text>
                            <Text className="text-red-500 text-lg">❤️</Text>
                            <Text className="text-gray-600 text-center text-sm">
                                {' '}for amazing food experiences
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
