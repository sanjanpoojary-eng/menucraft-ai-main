import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import { fetchRestaurantBySlug } from '../lib/api';
import { useCartStore } from '../store/cartStore';

export default function QRScannerScreen() {
    const router = useRouter();
    const { setOrderMode, setTableNumber } = useCartStore();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    useEffect(() => {
        // Request camera permission on mount
        if (!permission?.granted) {
            requestPermission();
        }
    }, []);

    const handleBarCodeScanned = async ({ type, data }: { type: string; data: string }) => {
        if (scanned) return;
        setScanned(true);

        try {
            // Parse QR code data
            // Format: https://menucraft.in/{slug}/menu
            // OR Scheme: menucraft://restaurant/{restaurant_id}?table={table_number}
            // OR JSON: {"type":"menucraft_restaurant","restaurant_id":"...","table_number":"..."}

            let restaurantId: string | null = null;
            let tableNumber: string | null = null;

            // Try parsing as Web URL
            if (data.includes('menucraft.in')) {
                try {
                    const url = new URL(data);
                    // Extract slug: /slug/menu -> slug
                    const pathParts = url.pathname.split('/').filter(p => p !== '');
                    const slug = pathParts[0]?.toLowerCase();
                    tableNumber = url.searchParams.get('table') || url.searchParams.get('t');

                    if (slug && slug !== 'restaurant' && slug !== 'menu') {
                        const restaurant = await fetchRestaurantBySlug(slug);
                        if (restaurant) {
                            restaurantId = restaurant.id;
                        }
                    }
                } catch (e) {
                    console.error('Web URL parse error:', e);
                }
            }

            // Try parsing as custom scheme if still no ID
            if (!restaurantId && data.startsWith('menucraft://restaurant/')) {
                const url = new URL(data);
                restaurantId = url.pathname.split('/').pop() || null;
                tableNumber = url.searchParams.get('table') || url.searchParams.get('t');
            }
            // Try parsing as JSON
            else if (!restaurantId && data.startsWith('{')) {
                const parsed = JSON.parse(data);
                if (parsed.type === 'menucraft_restaurant') {
                    restaurantId = parsed.restaurant_id || parsed.id;
                    tableNumber = parsed.table_number || parsed.table || null;
                }
            }

            if (!restaurantId) {
                Alert.alert(
                    'Invalid QR Code',
                    'This is not a recognized MenuCraft restaurant QR code.',
                    [{ text: 'Scan Again', onPress: () => setScanned(false) }]
                );
                return;
            }

            // Set dine-in mode and table number
            setOrderMode('dine-in');
            setTableNumber(tableNumber);

            // Navigate to restaurant
            Alert.alert(
                '🎉 Restaurant Found!',
                tableNumber
                    ? `Table ${tableNumber}\nLoading menu...`
                    : 'Loading menu...',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            router.replace(`/restaurant/${restaurantId}`);
                        },
                    },
                ]
            );
        } catch (error) {
            console.error('Error parsing QR code:', error);
            Alert.alert(
                'Error',
                'Something went wrong while reading the QR code.',
                [{ text: 'Scan Again', onPress: () => setScanned(false) }]
            );
        }
    };

    if (!permission) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-900">
                <Text className="text-white">Requesting camera permission...</Text>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-900 px-6">
                <Text className="text-6xl mb-4">📷</Text>
                <Text className="text-white text-xl font-bold mb-2 text-center">
                    Camera Permission Required
                </Text>
                <Text className="text-gray-400 text-center mb-6">
                    MenuCraft needs camera access to scan restaurant QR codes
                </Text>
                <TouchableOpacity
                    onPress={requestPermission}
                    className="bg-green-600 px-6 py-3 rounded-lg"
                >
                    <Text className="text-white font-bold">Grant Permission</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="mt-4 px-6 py-3"
                >
                    <Text className="text-gray-400">Cancel</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-black">
            <CameraView
                style={StyleSheet.absoluteFillObject}
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                }}
            />

            {/* Overlay - now a sibling instead of a child */}
            <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
                {/* Top Bar */}
                <View className="bg-black/70 px-4 py-3 pt-12">
                    <View className="flex-row items-center justify-between">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="bg-white/20 px-4 py-2 rounded-lg"
                        >
                            <Text className="text-white font-bold">✕ Cancel</Text>
                        </TouchableOpacity>
                        <Text className="text-white font-bold">Scan QR Code</Text>
                        <View className="w-20" />
                    </View>
                </View>

                {/* Center Frame */}
                <View className="flex-1 items-center justify-center" pointerEvents="box-none">
                    <View className="relative">
                        {/* Scanning Frame */}
                        <View className="w-64 h-64 border-4 border-white rounded-2xl">
                            {/* Corner Accents */}
                            <View className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-green-500 rounded-tl-2xl" />
                            <View className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-green-500 rounded-tr-2xl" />
                            <View className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-green-500 rounded-bl-2xl" />
                            <View className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-green-500 rounded-br-2xl" />
                        </View>

                        {/* Scanning Animation */}
                        {!scanned && (
                            <View className="absolute inset-0 items-center justify-center">
                                <View className="w-full h-1 bg-green-500 opacity-70" />
                            </View>
                        )}
                    </View>

                    {/* Instructions */}
                    <View className="mt-8 bg-black/70 px-6 py-4 rounded-2xl mx-4">
                        <Text className="text-white text-center font-bold mb-2">
                            📱 Scan Restaurant QR Code
                        </Text>
                        <Text className="text-gray-300 text-center text-sm">
                            Point your camera at the QR code on your table or at the restaurant entrance
                        </Text>
                    </View>
                </View>

                {/* Bottom Info */}
                <View className="bg-black/70 px-4 py-6 pb-8">
                    <View className="bg-green-600/20 border border-green-600 rounded-xl p-4">
                        <Text className="text-green-400 text-center text-sm">
                            🍽️ Dine-In Mode will be activated automatically
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
