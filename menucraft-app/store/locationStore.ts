import { create } from 'zustand';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LocationStore {
    userLocation: { latitude: number; longitude: number } | null;
    address: string | null;
    permissionGranted: boolean | null;
    loading: boolean;
    requestPermission: () => Promise<boolean>;
    getCurrentLocation: () => Promise<void>;
    setManualAddress: (address: string) => void;
    loadSavedAddress: () => Promise<void>;
}

export const useLocationStore = create<LocationStore>((set, get) => ({
    userLocation: null,
    address: null,
    permissionGranted: null,
    loading: false,

    requestPermission: async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            const granted = status === 'granted';
            set({ permissionGranted: granted });

            if (granted) {
                await get().getCurrentLocation();
            }

            return granted;
        } catch (error) {
            console.error('Error requesting location permission:', error);
            set({ permissionGranted: false });
            return false;
        }
    },

    getCurrentLocation: async () => {
        set({ loading: true });
        try {
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = location.coords;
            set({ userLocation: { latitude, longitude } });

            // Reverse geocode to get address
            const addresses = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            if (addresses.length > 0) {
                const addr = addresses[0];
                const formattedAddress = [
                    addr.name,
                    addr.street,
                    addr.district,
                    addr.city,
                    addr.region,
                ]
                    .filter(Boolean)
                    .join(', ');

                set({ address: formattedAddress });
                await AsyncStorage.setItem('userAddress', formattedAddress);
            }
        } catch (error) {
            console.error('Error getting location:', error);
        } finally {
            set({ loading: false });
        }
    },

    setManualAddress: async (address: string) => {
        set({ address });
        await AsyncStorage.setItem('userAddress', address);
    },

    loadSavedAddress: async () => {
        try {
            const savedAddress = await AsyncStorage.getItem('userAddress');
            if (savedAddress) {
                set({ address: savedAddress });
            }
        } catch (error) {
            console.error('Error loading saved address:', error);
        }
    },
}));
