import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useLocationStore } from '../../store/locationStore';

export default function ManualAddressScreen() {
    const router = useRouter();
    const setManualAddress = useLocationStore(state => state.setManualAddress);

    const [houseNo, setHouseNo] = useState('');
    const [street, setStreet] = useState('');
    const [landmark, setLandmark] = useState('');
    const [city, setCity] = useState('');
    const [pincode, setPincode] = useState('');
    const [label, setLabel] = useState('Home');

    const handleSaveAddress = async () => {
        if (!houseNo || !street || !city || !pincode) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        const fullAddress = `${houseNo}, ${street}${landmark ? ', ' + landmark : ''}, ${city} - ${pincode}`;
        await setManualAddress(fullAddress);

        Alert.alert('Success', 'Address saved successfully!', [
            { text: 'OK', onPress: () => router.back() },
        ]);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-gray-50"
        >
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                <View className="flex-1 p-6">
                    <Text className="text-2xl font-bold text-gray-900 mb-2">
                        Enter Complete Address
                    </Text>
                    <Text className="text-gray-600 mb-6">
                        This helps us serve you better
                    </Text>

                    <View className="mb-4">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">
                            House / Flat / Block No. *
                        </Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="Enter house number"
                            value={houseNo}
                            onChangeText={setHouseNo}
                            placeholderTextColor="#9ca3af"
                        />
                    </View>

                    <View className="mb-4">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">
                            Apartment / Road / Area *
                        </Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="Enter street address"
                            value={street}
                            onChangeText={setStreet}
                            placeholderTextColor="#9ca3af"
                        />
                    </View>

                    <View className="mb-4">
                        <Text className="text-sm font-semibold text-gray-700 mb-2">
                            Landmark (Optional)
                        </Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                            placeholder="E.g. near metro station"
                            value={landmark}
                            onChangeText={setLandmark}
                            placeholderTextColor="#9ca3af"
                        />
                    </View>

                    <View className="flex-row mb-4">
                        <View className="flex-1 mr-2">
                            <Text className="text-sm font-semibold text-gray-700 mb-2">
                                City *
                            </Text>
                            <TextInput
                                className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                                placeholder="City"
                                value={city}
                                onChangeText={setCity}
                                placeholderTextColor="#9ca3af"
                            />
                        </View>

                        <View className="flex-1 ml-2">
                            <Text className="text-sm font-semibold text-gray-700 mb-2">
                                Pincode *
                            </Text>
                            <TextInput
                                className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-base"
                                placeholder="Pincode"
                                value={pincode}
                                onChangeText={setPincode}
                                keyboardType="numeric"
                                maxLength={6}
                                placeholderTextColor="#9ca3af"
                            />
                        </View>
                    </View>

                    <View className="mb-6">
                        <Text className="text-sm font-semibold text-gray-700 mb-3">
                            Save Address As
                        </Text>
                        <View className="flex-row">
                            <TouchableOpacity
                                onPress={() => setLabel('Home')}
                                className={`flex-1 mr-2 py-3 rounded-lg border-2 ${label === 'Home'
                                        ? 'bg-orange-50 border-orange-500'
                                        : 'bg-white border-gray-300'
                                    }`}
                            >
                                <Text
                                    className={`text-center font-semibold ${label === 'Home' ? 'text-orange-600' : 'text-gray-700'
                                        }`}
                                >
                                    🏠 Home
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setLabel('Work')}
                                className={`flex-1 ml-2 py-3 rounded-lg border-2 ${label === 'Work'
                                        ? 'bg-orange-50 border-orange-500'
                                        : 'bg-white border-gray-300'
                                    }`}
                            >
                                <Text
                                    className={`text-center font-semibold ${label === 'Work' ? 'text-orange-600' : 'text-gray-700'
                                        }`}
                                >
                                    💼 Work
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <View className="p-6 bg-white border-t border-gray-200">
                <TouchableOpacity
                    onPress={handleSaveAddress}
                    className="bg-orange-500 py-4 rounded-lg items-center"
                >
                    <Text className="text-white font-bold text-lg">Save Address</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}
