import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Initialize Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCaUagehmNGinbSUSfT772qSatIBHfEx9o",
  authDomain: "unimate-a1c4e.firebaseapp.com",
  databaseURL:
    "https://unimate-a1c4e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "unimate-a1c4e",
  storageBucket: "unimate-a1c4e.appspot.com",
  messagingSenderId: "455786798017",
  appId: "1:455786798017:web:d575ef94a549a120e0ad40",
  measurementId: "G-P95WZ2CVME",
};

export const FIREBASE_APP = initializeApp(firebaseConfig);
export const FIREBASE_AUTH = initializeAuth(FIREBASE_APP, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const FIRESTORE_DB = getFirestore(FIREBASE_APP);
export const FIREBASE_STORAGE = getStorage(FIREBASE_APP);