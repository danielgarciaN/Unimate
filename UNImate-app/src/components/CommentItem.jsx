import React, { useState, useEffect } from "react";
import { Text, View, StyleSheet } from "react-native";
import { getDoc, doc } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { ProfileImage } from "./ProfileImage";

export const CommentItem = ({ userId, text }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const userDoc = await getDoc(doc(FIRESTORE_DB, "users", userId));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      setUser(userData);
    } else {
      alert("No user data available");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <View style={styles.container}>
      <ProfileImage
        profileImage={user.profilePhotoUrl}
        width={40}
        height={40}
      />
      <View style={styles.textContainer}>
        <Text style={styles.name}>{user.fullName}</Text>
        <Text style={styles.comment}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row", // Alinea horizontalmente los elementos
    backgroundColor: "#E8DFF5", // Fondo morado claro
    padding: 10,
    borderRadius: 20,
    alignItems: "flex-start", // Cambio clave: alinea los elementos al inicio verticalmente
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
    width: "85%",
    alignSelf: "center",
  },
  textContainer: {
    flex: 1, // Asegura que el contenedor de texto ocupe todo el espacio horizontal disponible después de la imagen
    marginLeft: 10,
  },
  name: {
    fontWeight: "bold",
    color: "#333",
  },
  comment: {
    color: "#666",
    flexWrap: 'wrap' // Asegura que el texto se envuelva si es muy largo
  },
});
