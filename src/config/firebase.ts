import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import { getAnalytics, isSupported } from 'firebase/analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Production Firebase Configuration - Alsat Project
const firebaseConfig = {
  apiKey: "AIzaSyB7L3A24QRf19Q6RJyE6Vcr_YSr6ksMXw8",
  authDomain: "isinolsun-5aa3f.firebaseapp.com",
  databaseURL: "https://isinolsun-5aa3f-default-rtdb.firebaseio.com",
  projectId: "isinolsun-5aa3f",
  storageBucket: "isinolsun-5aa3f.firebasestorage.app",
  messagingSenderId: "653698538472",
  appId: "1:653698538472:web:5c9d3c30cfad0127f4e1e7",
  measurementId: "G-1C1W30MP6T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services with proper persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// Initialize Analytics with support check
export const analytics = (async () => {
  try {
    if (typeof window !== 'undefined' && await isSupported()) {
      return getAnalytics(app);
    }
    return null;
  } catch (error) {
    console.log('Analytics not supported:', error);
    return null;
  }
})();

export default app;