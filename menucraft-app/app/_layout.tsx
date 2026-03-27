import 'react-native-url-polyfill/auto';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useCartStore } from '../store/cartStore';

export default function RootLayout() {
    const loadCart = useCartStore(state => state.loadCart);

    useEffect(() => {
        loadCart();
    }, []);

    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{ headerShown: false }}
            />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
                name="restaurant/[id]"
                options={{
                    headerTitle: 'Restaurant',
                    headerBackTitle: 'Back'
                }}
            />
            <Stack.Screen
                name="menu-item/[id]"
                options={{
                    headerTitle: 'Menu Item',
                    headerBackTitle: 'Back',
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name="auth/login"
                options={{
                    headerTitle: 'Login',
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name="auth/signup"
                options={{
                    headerTitle: 'Sign Up',
                    presentation: 'modal'
                }}
            />
            <Stack.Screen
                name="address/manual"
                options={{
                    headerTitle: 'Enter Address',
                    headerBackTitle: 'Back'
                }}
            />
            <Stack.Screen
                name="address/checkout"
                options={{
                    headerTitle: 'Checkout',
                    headerBackTitle: 'Back'
                }}
            />
            <Stack.Screen
                name="qr-scanner"
                options={{
                    headerShown: false,
                    presentation: 'fullScreenModal'
                }}
            />
            <Stack.Screen
                name="mode-selection"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="dine-in-options"
                options={{
                    headerShown: false
                }}
            />
        </Stack>
    );
}
