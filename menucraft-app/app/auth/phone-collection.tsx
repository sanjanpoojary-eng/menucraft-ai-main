import { useState } from 'react';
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

export default function PhoneCollectionScreen() {
    const router = useRouter();
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);

    const formatPhoneNumber = (input: string) => {
        // Format for Indian phone numbers: +91XXXXXXXXXX
        const digits = input.replace(/\D/g, '');
        if (digits.length <= 10) return '+91' + digits;
        return '+91' + digits.slice(-10);
    };

    const handlePhoneChange = (text: string) => {
        const formattedPhone = formatPhoneNumber(text);
        setPhone(formattedPhone);
    };

    const handleSubmit = async () => {
        if (!phone || phone.length < 13) {
            Alert.alert('Invalid Phone Number', 'Please enter a valid 10-digit phone number');
            return;
        }

        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                throw new Error('User not found');
            }

            const { error } = await supabase
                .from('profiles')
                .update({ phone })
                .eq('id', user.id);

            if (error) throw error;

            Alert.alert('Success', 'Phone number saved successfully!', [
                { text: 'OK', onPress: () => router.replace('/(tabs)') }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to save phone number');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        router.replace('/(tabs)');
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-gray-50"
        >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View className="flex-1 justify-center px-6 py-12">
                    <View className="items-center mb-8">
                        <Text className="text-6xl mb-4">📱</Text>
                        <Text className="text-3xl font-bold text-gray-900 mb-2">Add Phone Number</Text>
                        <Text className="text-gray-600 text-center">
                            Please provide your phone number for order updates and support
                        </Text>
                    </View>

                    <View className="mb-6">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">Phone Number</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="10-digit phone number"
                            value={phone.replace(/^\+91/, '')}
                            onChangeText={handlePhoneChange}
                            keyboardType="phone-pad"
                            maxLength={10}
                            placeholderTextColor="#9ca3af"
                        />
                        <Text className="text-xs text-gray-500 mt-1">
                            Format: +91 followed by your 10-digit number
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={!phone || phone.length < 13 || loading}
                        className={`py-4 rounded-lg items-center mb-4 ${!phone || phone.length < 13 || loading ? 'bg-gray-400' : 'bg-primary-600'
                            }`}
                    >
                        <Text className="text-white font-bold text-lg">
                            {loading ? 'Saving...' : 'Save Phone Number'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleSkip}
                        disabled={loading}
                        className="py-3 items-center"
                    >
                        <Text className="text-gray-600 font-semibold">
                            Skip for now
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
