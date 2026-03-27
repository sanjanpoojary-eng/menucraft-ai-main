import { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Alert,
    ScrollView,
    Modal,
    TextInput,
    ActivityIndicator,
    Image,
    Switch
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { fetchUserProfile, updateUserProfile } from '../../lib/api';

export default function ProfileScreen() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // Modal states
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({
        full_name: '',
        phone: '',
    });

    // Preferences
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                const profileData = await fetchUserProfile(user.id);
                setProfile(profileData);
                setEditForm({
                    full_name: profileData?.full_name || '',
                    phone: profileData?.phone || '',
                });
            }
        } catch (error) {
            console.error('Error checking user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        if (!user) return;
        setUpdating(true);
        try {
            const updatedProfile = await updateUserProfile(user.id, editForm);
            setProfile(updatedProfile);
            setShowEditModal(false);
            Alert.alert('Success', 'Profile updated successfully');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await supabase.auth.signOut();
                        setUser(null);
                        setProfile(null);
                    },
                },
            ]
        );
    };

    const handleFeaturePress = (feature: string) => {
        Alert.alert('Feature Coming Soon', `${feature} will be available in the next update!`);
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#ef4444" />
                <Text className="mt-4 text-gray-600">Loading profile...</Text>
            </View>
        );
    }

    if (!user) {
        return (
            <View className="flex-1 bg-gray-50">
                <View className="items-center justify-center px-6 py-20">
                    <Text className="text-6xl mb-4">👤</Text>
                    <Text className="text-gray-600 text-lg font-semibold mb-2">Welcome to MenuCraft</Text>
                    <Text className="text-gray-500 text-sm text-center mb-6">
                        Login or create an account to access your profile and orders
                    </Text>

                    <TouchableOpacity
                        onPress={() => router.push('/auth/login')}
                        className="bg-orange-500 px-8 py-4 rounded-lg mb-3 w-full"
                    >
                        <Text className="text-white font-bold text-center text-lg">Login</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/auth/signup')}
                        className="bg-white border-2 border-orange-500 px-8 py-4 rounded-lg w-full"
                    >
                        <Text className="text-orange-500 font-bold text-center text-lg">Sign Up</Text>
                    </TouchableOpacity>
                </View>

                <View className="px-6 py-4">
                    <Text className="text-lg font-semibold text-gray-900 mb-4">Features</Text>

                    <View className="bg-white rounded-xl p-4 mb-3">
                        <Text className="text-base font-semibold text-gray-900 mb-1">🛒 Easy Ordering</Text>
                        <Text className="text-sm text-gray-600">
                            Browse menus and place orders from your favorite restaurants
                        </Text>
                    </View>

                    <View className="bg-white rounded-xl p-4 mb-3">
                        <Text className="text-base font-semibold text-gray-900 mb-1">📦 Track Orders</Text>
                        <Text className="text-sm text-gray-600">
                            Real-time updates on your order status
                        </Text>
                    </View>

                    <View className="bg-white rounded-xl p-4">
                        <Text className="text-base font-semibold text-gray-900 mb-1">⭐ Save Favorites</Text>
                        <Text className="text-sm text-gray-600">
                            Keep track of your favorite restaurants and dishes
                        </Text>
                    </View>
                </View>
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-gray-50">
            {/* Profile Header */}
            <View className="bg-orange-600 px-6 pt-12 pb-8">
                <View className="items-center">
                    <View className="w-24 h-24 rounded-full bg-white items-center justify-center mb-4 overflow-hidden border-4 border-orange-400">
                        {profile?.avatar_url ? (
                            <Image source={{ uri: profile.avatar_url }} className="w-full h-full" />
                        ) : (
                            <Text className="text-5xl">👤</Text>
                        )}
                    </View>
                    <Text className="text-white text-2xl font-bold mb-1">
                        {profile?.full_name || user.email?.split('@')[0] || 'User'}
                    </Text>
                    <Text className="text-white text-sm opacity-90">{user.email}</Text>
                </View>
            </View>

            <View className="px-6 py-6">
                <Text className="text-lg font-semibold text-gray-900 mb-4">Account</Text>

                <TouchableOpacity
                    onPress={() => setShowEditModal(true)}
                    className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm"
                >
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">📝</Text>
                        <Text className="text-base text-gray-900">Edit Profile</Text>
                    </View>
                    <Text className="text-gray-400">›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => handleFeaturePress('Saved Addresses')}
                    className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm"
                >
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">📍</Text>
                        <Text className="text-base text-gray-900">Saved Addresses</Text>
                    </View>
                    <Text className="text-gray-400">›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => handleFeaturePress('Payment Methods')}
                    className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm"
                >
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">💳</Text>
                        <Text className="text-base text-gray-900">Payment Methods</Text>
                    </View>
                    <Text className="text-gray-400">›</Text>
                </TouchableOpacity>

                <Text className="text-lg font-semibold text-gray-900 mb-4 mt-6">Preferences</Text>

                <View className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm">
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">🔔</Text>
                        <Text className="text-base text-gray-900">Notifications</Text>
                    </View>
                    <Switch
                        value={notificationsEnabled}
                        onValueChange={setNotificationsEnabled}
                        trackColor={{ false: '#d1d5db', true: '#f97316' }}
                        thumbColor="#ffffff"
                    />
                </View>

                <View className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm">
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">🌙</Text>
                        <Text className="text-base text-gray-900">Dark Mode</Text>
                    </View>
                    <Switch
                        value={darkMode}
                        onValueChange={(val) => {
                            setDarkMode(val);
                            Alert.alert('Dark Mode', 'Dark mode will be applied in the next update!');
                        }}
                        trackColor={{ false: '#d1d5db', true: '#f97316' }}
                        thumbColor="#ffffff"
                    />
                </View>

                <Text className="text-lg font-semibold text-gray-900 mb-4 mt-6">Support</Text>

                <TouchableOpacity
                    onPress={() => handleFeaturePress('Help & Support')}
                    className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm"
                >
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">❓</Text>
                        <Text className="text-base text-gray-900">Help & Support</Text>
                    </View>
                    <Text className="text-gray-400">›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => handleFeaturePress('Terms & Privacy')}
                    className="bg-white rounded-xl p-4 mb-3 flex-row items-center justify-between shadow-sm"
                >
                    <View className="flex-row items-center">
                        <Text className="text-2xl mr-3">📄</Text>
                        <Text className="text-base text-gray-900">Terms & Privacy</Text>
                    </View>
                    <Text className="text-gray-400">›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleLogout}
                    className="bg-red-50 rounded-xl p-4 mb-6 flex-row items-center justify-center mt-6 border border-red-100"
                >
                    <Text className="text-2xl mr-3">🚪</Text>
                    <Text className="text-base text-red-600 font-semibold">Logout</Text>
                </TouchableOpacity>

                <Text className="text-center text-gray-400 text-xs mb-6">
                    Version 1.0.0
                </Text>
            </View>

            {/* Edit Profile Modal */}
            <Modal
                visible={showEditModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowEditModal(false)}
            >
                <View className="flex-1 bg-black/50 justify-end">
                    <View className="bg-white rounded-t-3xl p-6 h-[60%]">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-xl font-bold text-gray-900">Edit Profile</Text>
                            <TouchableOpacity onPress={() => setShowEditModal(false)}>
                                <Text className="text-gray-500 text-lg">✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <View className="mb-4">
                                <Text className="text-sm font-semibold text-gray-700 mb-2">Full Name</Text>
                                <TextInput
                                    className="bg-gray-100 p-4 rounded-xl text-base"
                                    value={editForm.full_name}
                                    onChangeText={(text) => setEditForm(prev => ({ ...prev, full_name: text }))}
                                    placeholder="Enter your name"
                                />
                            </View>

                            <View className="mb-6">
                                <Text className="text-sm font-semibold text-gray-700 mb-2">Phone Number</Text>
                                <TextInput
                                    className="bg-gray-100 p-4 rounded-xl text-base"
                                    value={editForm.phone}
                                    onChangeText={(text) => setEditForm(prev => ({ ...prev, phone: text }))}
                                    placeholder="Enter your phone number"
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <TouchableOpacity
                                onPress={handleUpdateProfile}
                                disabled={updating}
                                className={`p-4 rounded-xl items-center justify-center ${updating ? 'bg-gray-400' : 'bg-orange-500'}`}
                            >
                                {updating ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white font-bold text-lg">Save Changes</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}
