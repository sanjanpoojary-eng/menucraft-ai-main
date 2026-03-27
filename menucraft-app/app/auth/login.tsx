import { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const [request, response, promptAsync] = Google.useAuthRequest({
        // For Expo Go development, use the web client ID as the default clientId
        clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '189329999883-2cdk0l62d9ebailk40kvaamponkgbinh.apps.googleusercontent.com',
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || 'YOUR_IOS_CLIENT_ID',
        androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || 'YOUR_ANDROID_CLIENT_ID',
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '189329999883-2cdk0l62d9ebailk40kvaamponkgbinh.apps.googleusercontent.com',
    });

    useEffect(() => {
        if (response?.type === 'success') {
            const { authentication } = response;
            const idToken = authentication?.idToken;

            if (idToken) {
                handleGoogleSignIn(idToken);
            } else {
                console.error('Google auth success but no ID token:', response);
                Alert.alert('Login Error', 'Failed to get ID token from Google. Please ensure client IDs are correct.');
            }
        } else if (response?.type === 'error') {
            Alert.alert('Google Login Error', response.error?.message || 'Failed to connect to Google');
        }
    }, [response]);

    const handleGoogleSignIn = async (token: string | undefined) => {
        if (!token) return;

        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token,
            });

            if (error) throw error;

            // Check if phone number exists
            const { data: profile } = await supabase
                .from('profiles')
                .select('phone, user_type')
                .eq('id', data.user?.id)
                .single();

            if (!profile?.phone) {
                router.push('/auth/phone-collection');
            } else {
                // Navigate based on user type
                if (profile.user_type === 'customer') {
                    router.replace('/(tabs)');
                } else {
                    Alert.alert('Error', 'This app is for customers only');
                    await supabase.auth.signOut();
                }
            }
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (error) throw error;

            // Check user type and phone number
            const { data: profile } = await supabase
                .from('profiles')
                .select('phone, user_type')
                .eq('id', data.user?.id)
                .single();

            if (profile?.user_type !== 'customer') {
                await supabase.auth.signOut();
                Alert.alert('Error', 'This app is for customers only');
                return;
            }

            if (!profile?.phone) {
                router.push('/auth/phone-collection');
            } else {
                router.replace('/(tabs)');
            }
        } catch (error: any) {
            Alert.alert('Login Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-gray-50"
        >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View className="flex-1 justify-center px-6 py-12">
                    <View className="items-center mb-8">
                        <Text className="text-6xl mb-4">🍽️</Text>
                        <Text className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</Text>
                        <Text className="text-gray-600 text-center">
                            Login to continue ordering from your favorite restaurants
                        </Text>
                    </View>

                    {/* Google Sign In Button */}
                    <TouchableOpacity
                        onPress={() => promptAsync()}
                        disabled={!request || loading}
                        className="bg-white border border-gray-300 rounded-lg py-3 px-4 mb-4 flex-row items-center justify-center"
                    >
                        <Text className="text-gray-700 font-semibold text-base">
                            {loading ? 'Connecting...' : 'Continue with Google'}
                        </Text>
                    </TouchableOpacity>

                    <View className="flex-row items-center mb-4">
                        <View className="flex-1 h-px bg-gray-300" />
                        <Text className="mx-4 text-gray-500 text-sm">OR</Text>
                        <View className="flex-1 h-px bg-gray-300" />
                    </View>

                    <View className="mb-6">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">Email</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                            placeholderTextColor="#9ca3af"
                        />
                    </View>

                    <View className="mb-6">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">Password</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            placeholderTextColor="#9ca3af"
                        />
                    </View>

                    <TouchableOpacity className="mb-6">
                        <Text className="text-primary-600 text-sm font-semibold text-right">
                            Forgot Password?
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleLogin}
                        disabled={loading}
                        className={`py-4 rounded-lg items-center mb-4 ${loading ? 'bg-gray-400' : 'bg-primary-600'
                            }`}
                    >
                        <Text className="text-white font-bold text-lg">
                            {loading ? 'Logging in...' : 'Login'}
                        </Text>
                    </TouchableOpacity>

                    <View className="flex-row justify-center items-center">
                        <Text className="text-gray-600">Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/auth/signup')}>
                            <Text className="text-primary-600 font-semibold">Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
