import { useState, useEffect, useCallback } from "react";
import { Link, useFocusEffect, useRouter } from "expo-router";
import {
  TextInput,
  Text,
  View,
  FlatList,
  StyleSheet,
  Button,
  TouchableOpacity,
} from "react-native";
import { collection, getDocs, query, where } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { Ionicons } from "@expo/vector-icons";
import StartChatButton from "./StartChatButton";
import { useAuth } from "../context/auth-ctx";
import { useNavigation } from "@react-navigation/native";

export function SearchFriends({ startChat = false }) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const router = useRouter();
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      setSearchQuery(""); // Clear search query when the screen is focused
      if (!startChat) {
        setFilteredUsers([]); // Clear filtered users when the screen is focused
      }
    }, [startChat])
  );

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        let usersSnapshot;
        if (startChat && user.friends && user.friends.length > 0) {
          // Solo buscar amigos si startChat es true y el usuario tiene amigos
          const friendsQuery = query(
            collection(FIRESTORE_DB, "users"),
            where("id", "in", user.friends)
          );
          usersSnapshot = await getDocs(friendsQuery);
        } else {
          // Cargar todos los usuarios si no estamos en modo startChat
          usersSnapshot = await getDocs(collection(FIRESTORE_DB, "users"));
        }
        const usersData = usersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(usersData);
        setFilteredUsers([]);
      } catch (error) {
        console.error("Error fetching users: ", error);
      }
    };

    fetchUsers();
  }, [user.id, user.friends, startChat]);

  useEffect(() => {
    const filterUsers = () => {
      const lowercasedQuery = searchQuery.toLowerCase();
      return users.filter(
        (userItem) =>
          (userItem.fullName.toLowerCase().includes(lowercasedQuery) ||
            userItem.username.toLowerCase().includes(lowercasedQuery)) &&
          userItem.id !== user.id
      );
    };

    const results = filterUsers();
    if (searchQuery) {
      setFilteredUsers(results);
    } else {
      if (startChat) {
        setFilteredUsers(results);
      } else {
        setFilteredUsers([]);
      }
    }
  }, [searchQuery, users, user.id]);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.goBackArrow}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={30} color="black" />
      </TouchableOpacity>

      <View style={styles.searchContainer}>
        <Text style={styles.title}>
          {startChat ? "Empezar un chat con amigos" : "Buscar nuevos amigos"}
        </Text>
        <View style={styles.searchSection}>
          <Ionicons name="search" size={20} color="#b4a2cd" />
          <TextInput
            placeholder="Buscar por nombre o nombre de usuario"
            placeholderTextColor="#C4C4C4"
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.groupChatButtonContainer}>
        {startChat && (
          <Button
            title="Crear un chat grupal"
            onPress={() => router.push("/chat/chat-grupal")}
            color="#6a1b9a"
          />
        )}
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.userContainer}>
            <Link
              href={{ pathname: "/users/user", params: { userId: item.id } }}
              style={styles.link}
            >
              <Text style={styles.userName}>
                {item.fullName} (@{item.username})
              </Text>
              {startChat && <StartChatButton friendId={item.id} />}
            </Link>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: "20%",
  },
  goBackArrow: {
    position: "absolute",
    top: 55, // Ajusta según sea necesario
    left: 20, // Ajusta según sea necesario
    zIndex: 1,
  },
  searchContainer: {
    alignItems: "center",
  },
  searchSection: {
    backgroundColor: "#F2F2F2",
    borderRadius: 30,
    padding: 10,
    fontSize: 16,
    marginHorizontal: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 23,
  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 15,
    color: "#000",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    height: 20,
  },
  userContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingVertical: 13,
    marginHorizontal: 17,
  },
  userName: {
    fontSize: 14,
    color: "#333",
  },
  link: {
    textDecorationLine: "none",
  },
  groupChatButtonContainer: {
    marginVertical: 10,
  },
});

export default SearchFriends;
