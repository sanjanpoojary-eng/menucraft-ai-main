import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';
import { useCartStore } from '../../store/cartStore';

function TabBarIcon({ name, focused }: { name: string; focused: boolean }) {
    const icons: { [key: string]: string } = {
        home: focused ? '🏠' : '🏡',
        cart: focused ? '🛒' : '🛒',
        orders: focused ? '📦' : '📦',
        profile: focused ? '👤' : '👤',
    };

    return (
        <Text style={{ fontSize: 24 }}>
            {icons[name] || '•'}
        </Text>
    );
}

export default function TabLayout() {
    const itemCount = useCartStore(state => state.getItemCount());

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#ef4444',
                tabBarInactiveTintColor: '#6b7280',
                headerShown: true,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Restaurants',
                    headerTitle: 'MenuCraft',
                    tabBarIcon: ({ focused }) => <TabBarIcon name="home" focused={focused} />,
                }}
            />
            <Tabs.Screen
                name="cart"
                options={{
                    title: 'Cart',
                    headerTitle: 'My Cart',
                    tabBarIcon: ({ focused }) => <TabBarIcon name="cart" focused={focused} />,
                    tabBarBadge: itemCount > 0 ? itemCount : undefined,
                }}
            />
            <Tabs.Screen
                name="orders"
                options={{
                    title: 'Orders',
                    headerTitle: 'My Orders',
                    tabBarIcon: ({ focused }) => <TabBarIcon name="orders" focused={focused} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    headerTitle: 'My Profile',
                    tabBarIcon: ({ focused }) => <TabBarIcon name="profile" focused={focused} />,
                }}
            />
        </Tabs>
    );
}
