import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { ProfileImage } from "./ProfileImage";
import { Ionicons } from "@expo/vector-icons";

export const FriendRequestCard = ({ request, onAccept, onDecline }) => {
  const [loading, setLoading] = useState(true);
  const [userRequest, setUserRequest] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDoc = await getDoc(doc(FIRESTORE_DB, "users", request.from));
        if (userDoc.exists()) {
          setUserRequest(userDoc.data());
        }
      } catch (error) {
        alert(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [request]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.requestItem}>
      <ProfileImage
        profileImage={userRequest.profilePhotoUrl}
        style={styles.profileImage}
      />

      <View style={styles.textContainer}>
        <Text style={styles.requestTextUser}>{userRequest.fullName}</Text>
        <Text style={styles.requestText}>{request.message}</Text>
      </View>

      <View style={styles.buttonsStyle}>
        <TouchableOpacity onPress={() => onAccept(request)}>
          <Ionicons name="checkmark-outline" size={35} color="#8c4ed6" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDecline(request)}>
          <Ionicons name="close-outline" size={35} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  requestItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#faf4ff",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingLeft: 20,
  },
  textContainer: {
    flex: 1,
    marginLeft: 10, // Espacio entre la imagen y los textos
  },
  requestText: {
    color: "#666",
  },
  requestTextUser: {
    fontWeight: "bold",
    color: "#333",
  },
  buttonsStyle: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  profileImage: {
    width: 50, // Ajuste del tamaño de la imagen
    height: 50, // Ajuste del tamaño de la imagen
    borderRadius: 25, // Mantenlo como círculo
  },
});
