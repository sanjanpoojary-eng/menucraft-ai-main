import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../store/cartStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const FloatingCartBar = () => {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { restaurantCarts, getItemCount } = useCartStore();

    const itemCount = getItemCount();

    if (itemCount === 0) return null;

    // Get images for the first 3 items in the cart
    const cartImages = restaurantCarts
        .flatMap(rc => rc.items)
        .map(item => item.menuItem.image_url)
        .filter(url => !!url)
        .slice(0, 3);

    return (
        <View style={[styles.container, { bottom: insets.bottom + 16 }]}>
            <TouchableOpacity
                onPress={() => router.push('/cart')}
                className="bg-green-700 rounded-full flex-row items-center justify-between px-4 py-3 shadow-lg"
                activeOpacity={0.9}
            >
                <View className="flex-row items-center">
                    {/* Stacked Images */}
                    <View className="flex-row items-center mr-4" style={{ width: 40 + (cartImages.length > 0 ? (cartImages.length - 1) * 15 : 0) }}>
                        {cartImages.length > 0 ? (
                            cartImages.map((uri, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.imageWrapper,
                                        { left: index * 15, zIndex: 10 - index }
                                    ]}
                                >
                                    <Image
                                        source={{ uri: uri || undefined }}
                                        style={styles.itemImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            ))
                        ) : (
                            <View className="bg-green-600 w-10 h-10 rounded-full items-center justify-center">
                                <Text className="text-xl">🛒</Text>
                            </View>
                        )}
                    </View>

                    <View>
                        <Text className="text-white font-bold text-base leading-5">View cart</Text>
                        <Text className="text-green-100 text-xs font-semibold uppercase">
                            {itemCount} {itemCount === 1 ? 'ITEM' : 'ITEMS'}
                        </Text>
                    </View>
                </View>

                <View className="flex-row items-center">
                    <Text className="text-white text-xl ml-2">›</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        right: 20,
        zIndex: 1000,
    },
    imageWrapper: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#fff',
        backgroundColor: '#fff',
        overflow: 'hidden',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
});
