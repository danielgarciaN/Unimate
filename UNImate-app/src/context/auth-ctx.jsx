import { createContext, useContext, useState, useEffect } from "react";
import { router } from "expo-router";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { FIREBASE_AUTH, FIRESTORE_DB } from "../firebase/config";

// Create a context for authentication
const AuthContext = createContext({
  setUser: () => {},
  register: async () => null,
  signIn: async () => null,
  signOut: async () => null,
  user: null,
  isLoading: false,
  sendVerificationEmail: async () => null,
  checkEmailVerified: async () => null,
});

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Effect to listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(FIREBASE_AUTH, async (user) => {
      // If user is authenticated
      if (user) {
        const id = user.uid;
        const usersRef = collection(FIRESTORE_DB, "users");
        const docRef = doc(usersRef, id);
        try {
          const firestoreDocument = await getDoc(docRef);
          if (!firestoreDocument.exists) {
            alert("User does not exist anymore.");
            return;
          }
          const userData = firestoreDocument.data();
          setUser(userData);

          // Start checking for email verification status only if email is not verified
          if (!user.emailVerified) {
            sendVerificationEmail();
            startEmailVerificationCheck();

            router.replace("/auth/verify-email");
          } else {
            router.replace("/"); // User's email is already verified, navigate to home
          }
        } catch (error) {
          alert(error);
        }
      } else {
        // If user is not authenticated
        setUser(null);
      }

      // Set loading state to false once authentication state is determined
      setIsLoading(false);
    });

    // Unsubscribe from the listener when the component unmounts
    return () => unsubscribe();
  }, []);

  const register = async (email, password, fullName, username) => {
    try {
      await registerFirebaseAccount(email, password, fullName, username);
    } catch (error) {
      alert(error);
    }
  };

  const signIn = async (email, password) => {
    try {
      await signInFirebaseAccount(email, password);
    } catch (error) {
      alert(error);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(FIREBASE_AUTH);
    } catch (error) {
      alert(error);
    }
  };

  const sendVerificationEmail = async () => {
    if (FIREBASE_AUTH.currentUser) {
      await sendEmailVerification(FIREBASE_AUTH.currentUser);
    }
  };

  const startEmailVerificationCheck = () => {
    const checkEmailVerifiedInterval = setInterval(async () => {
      const verified = await checkEmailVerified();

      if (verified) {
        clearInterval(checkEmailVerifiedInterval);
      }
    }, 3000); // Check every 3 seconds
  };

  const checkEmailVerified = async () => {
    await FIREBASE_AUTH.currentUser.reload();

    if (FIREBASE_AUTH.currentUser.emailVerified) {
      const userRef = doc(FIRESTORE_DB, "users", FIREBASE_AUTH.currentUser.uid);

      await updateDoc(userRef, {
        emailVerified: true,
      });

      setUser({ ...user, emailVerified: true });

      router.replace("/"); // Navigate to home if email is verified

      return true;
    }

    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        setUser,
        register,
        signIn,
        signOut: signOutUser,
        user,
        isLoading,
        sendVerificationEmail,
        checkEmailVerified,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const registerFirebaseAccount = async (email, password, fullName, username) => {
  try {
    const response = await createUserWithEmailAndPassword(
      FIREBASE_AUTH,
      email,
      password
    );
    const uid = response.user.uid;

    const profilePhotoUrl = "";

    const data = {
      id: uid,
      email,
      fullName,
      username,
      emailVerified: false,
      profilePhotoUrl,
    };

    const usersRef = collection(FIRESTORE_DB, "users");
    const docRef = doc(usersRef, uid);
    await setDoc(docRef, data);

    await updateProfile(response.user, {
      displayName: fullName,
      photoURL: profilePhotoUrl,
    });
  } catch (error) {
    alert(error);
  }
};

const signInFirebaseAccount = async (email, password) => {
  try {
    await signInWithEmailAndPassword(FIREBASE_AUTH, email, password);
  } catch (error) {
    alert(error);
  }
};
