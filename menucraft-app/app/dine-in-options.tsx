import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function DineInOptionsScreen() {
    const router = useRouter();

    return (
        <View className="flex-1 bg-white">
            {/* Header */}
            <View className="px-6 pt-16 pb-8">
                <TouchableOpacity onPress={() => router.back()} className="mb-4">
                    <Text className="text-2xl">← Back</Text>
                </TouchableOpacity>
                <Text className="text-4xl font-bold text-gray-900 mb-2">Dine-In</Text>
                <Text className="text-lg text-gray-600">Choose how to find your restaurant</Text>
            </View>

            {/* Options */}
            <View className="flex-1 px-6">
                {/* Scan QR Code Option */}
                <TouchableOpacity
                    onPress={() => router.push('/qr-scanner')}
                    className="bg-orange-500 rounded-3xl p-8 mb-6 shadow-lg"
                    style={{ elevation: 8 }}
                >
                    <View className="items-center">
                        <Text className="text-7xl mb-4">📷</Text>
                        <Text className="text-3xl font-bold text-white mb-2">SCAN QR CODE</Text>
                        <Text className="text-white text-center text-base mb-4 opacity-90">
                            Scan the QR code on your table
                        </Text>

                        <View className="bg-white/20 rounded-xl p-4 w-full">
                            <Text className="text-white text-center font-semibold">
                                Quick & Easy • Table Number Auto-filled
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {/* Browse Restaurants Option */}
                <TouchableOpacity
                    onPress={() => router.push('/(tabs)')}
                    className="bg-gray-800 rounded-3xl p-8 shadow-lg"
                    style={{ elevation: 8 }}
                >
                    <View className="items-center">
                        <Text className="text-7xl mb-4">🏪</Text>
                        <Text className="text-3xl font-bold text-white mb-2">BROWSE RESTAURANTS</Text>
                        <Text className="text-white text-center text-base mb-4 opacity-90">
                            Find and select your restaurant manually
                        </Text>

                        <View className="bg-white/20 rounded-xl p-4 w-full">
                            <Text className="text-white text-center font-semibold">
                                View All Restaurants • Search & Filter
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Info Banner */}
            <View className="mx-6 mb-8 bg-orange-50 border border-orange-200 rounded-xl p-4">
                <View className="flex-row items-start">
                    <Text className="text-2xl mr-3">💡</Text>
                    <View className="flex-1">
                        <Text className="text-orange-900 font-semibold mb-1">Dine-In Mode Active</Text>
                        <Text className="text-orange-700 text-sm">
                            You can only order from one restaurant. No delivery charges apply.
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
