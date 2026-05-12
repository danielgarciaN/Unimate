import React, { createContext, useContext, useState } from 'react';
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_DB } from "./firebase/config";

const UsernamesContext = createContext({});

export const UsernamesProvider = ({ children }) => {
  const [usernames, setUsernames] = useState({});

  const loadUsername = async (userId) => {
    if (!usernames[userId]) { // Check if already loaded
      const userRef = doc(FIRESTORE_DB, "users", userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setUsernames(prev => ({ ...prev, [userId]: userSnap.data().username }));
      }
    }
  };

  return (
    <UsernamesContext.Provider value={{ usernames, loadUsername }}>
      {children}
    </UsernamesContext.Provider>
  );
};

export const useUsernames = () => useContext(UsernamesContext);
