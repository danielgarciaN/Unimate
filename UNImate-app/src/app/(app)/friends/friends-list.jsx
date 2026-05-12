import { useEffect, useState } from "react";
import {
  FlatList,
  Text,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "../../../context/auth-ctx";
import {
  collection,
  doc,
  getDoc,
  updateDoc,
  arrayRemove,
  deleteDoc,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import { router } from "expo-router";
import { ProfileImage } from "../../../components/ProfileImage";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function FriendsList() {
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [friendsData, setFriendsData] = useState([]);

  // Function to fetch friend data from Firebase
  const fetchFriendData = async (friendId) => {
    try {
      const friendRef = doc(FIRESTORE_DB, "users", friendId);
      const friendSnap = await getDoc(friendRef);
      if (friendSnap.exists()) {
        return friendSnap.data();
      }
    } catch (error) {
      alert(error);
    }

    return null;
  };

  // UseEffect hook to fetch friend data when the component mounts
  useEffect(() => {
    const fetchFriendsInfo = async () => {
      setLoading(true);
      const friendsInfo = [];

      if (!user.friends || user.friends.length === 0) {
        setFriendsData([]);
        setLoading(false);
        return;
      }

      for (const friendId of user.friends) {
        const friendData = await fetchFriendData(friendId);
        if (friendData) {
          friendsInfo.push(friendData);
        }
      }
      setFriendsData(friendsInfo);

      setLoading(false);
    };

    fetchFriendsInfo();
  }, [user.friends]);

  // Function to render each friend item
  const renderFriendItem = ({ item }) => {
    const goPerfil = () => {
      router.push({
        pathname: "/users/user",
        params: { userId: item.id },
      });
    };

    const deleteFriend = async () => {
      try {
        // Get a reference to the users' documents
        const userDoc = doc(FIRESTORE_DB, "users", user.id);
        const friendDoc = doc(FIRESTORE_DB, "users", item.id);

        // Remove the friend from the user's friends list
        await updateDoc(userDoc, {
          friends: arrayRemove(item.id),
        });

        // Remove the user from the friend's friends list
        await updateDoc(friendDoc, {
          friends: arrayRemove(user.id),
        });

        // Construct the friend request document IDs
        const friendRequestId1 = `${user.id}_${item.id}`;
        const friendRequestId2 = `${item.id}_${user.id}`;

        // Get references to the friend request documents
        const friendRequestDoc1 = doc(
          FIRESTORE_DB,
          "friend_requests",
          friendRequestId1
        );
        const friendRequestDoc2 = doc(
          FIRESTORE_DB,
          "friend_requests",
          friendRequestId2
        );

        // Delete the friend request documents if they exist
        await deleteDoc(friendRequestDoc1);
        await deleteDoc(friendRequestDoc2);

        setUser({
          ...user,
          friends: user.friends.filter((friend) => friend !== item.id),
        });
      } catch (error) {
        alert(error);
      }
    };

    return (
      <TouchableOpacity
        onPress={goPerfil}
        disabled={loading}
        style={styles.link}
      >
        <View style={styles.friendItem}>
          <ProfileImage
            profileImage={item.profilePhotoUrl}
            style={styles.profileImage}
          />
          <View style={styles.textContainer}>
            <Text style={styles.username}>@{item.username}</Text>
            <Text style={styles.fullName}>{item.fullName}</Text>
          </View>
          <TouchableOpacity onPress={deleteFriend} style={styles.trashIconContainer}>
            <Ionicons name="trash-outline" size={24} color="red" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      {loading ? (
        <Text>Loading friends list...</Text>
      ) : (
        <View style={styles.container}>
          <FlatList
            data={friendsData}
            renderItem={renderFriendItem}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Text>No friends</Text>}
            contentContainerStyle={styles.flatListContent}
          />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#b4a2cd",
  },
  flatListContent: {
    paddingBottom: 20,
  },
  link: {
    width: width - 20, // Restar el padding
    alignSelf: "center",
  },
  friendItem: {
    flexDirection: "row",
    alignItems: "center", // Centra verticalmente los elementos en el contenedor
    justifyContent: "space-between", // Coloca los elementos en los extremos
    padding: 20,
    borderBottomWidth: 2,
    backgroundColor: "#faf4ff",
    borderColor: "#ddd",
    borderRadius: 10,
    marginBottom: 10,
    width: "100%", // Asegúrate de que cada elemento amigo ocupe todo el ancho
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  textContainer: {
    marginLeft: 10,
    flex: 1,
  },
  username: {
    fontWeight: "bold",
    color: "#333",
  },
  fullName: {
    color: "#666",
  },
  trashIconContainer: {
    justifyContent: "center", // Centra verticalmente el icono de la papelera
    alignItems: "center",
  },
});
