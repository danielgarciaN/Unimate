import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TextInput,
} from "react-native";
import {
  getDocs,
  collection,
  where,
  query,
  doc,
  getDoc,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import { useAuth } from "../../../context/auth-ctx";
import { Link } from "expo-router";
import { ProfileImage } from "../../../components/ProfileImage";

function ChatScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      setLoading(true);
      const chatsCollection = collection(FIRESTORE_DB, "chats");
      const chatsQuery = query(
        chatsCollection,
        where("users", "array-contains", user.id)
      );
      const chatsSnapshot = await getDocs(chatsQuery);
      const chatsData = await Promise.all(
        chatsSnapshot.docs.map(async (doc) => {
          const chat = doc.data();
          const otherUserId = chat.users.find((userId) => userId !== user.id);
          const otherUserData = otherUserId
            ? await getUserData(otherUserId)
            : null;

          // Use group image if available, otherwise fallback to other user's image
          const profileImageUrl = chat.isGroup
            ? chat.groupImage
            : otherUserData.profilePhotoUrl;

          return {
            id: doc.id,
            name:
              chat.name ||
              (otherUserData ? otherUserData.username : "Unknown User"),
            profileImageUrl,
            lastMessage: chat.lastMessage || "No hay mensajes aún",
          };
        })
      );
      setChats(chatsData);
    } catch (error) {
      alert(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const getUserData = async (userId) => {
    if (!userId) return null;

    try {
      const userDocRef = doc(FIRESTORE_DB, "users", userId);
      const userDocSnapshot = await getDoc(userDocRef);
      if (userDocSnapshot.exists()) {
        const userData = userDocSnapshot.data();
        return userData;
      } else {
        return null;
      }
    } catch (error) {
      return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.containerLoading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  if (chats.length === 0) {
    return (
      <View style={styles.containerLoading}>
        <Text>No hay chats disponibles</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => {
            setRefreshing(true);
            fetchChats();
          }}
        >
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}> Chats</Text>
        <View style={styles.profileButton}>
          <ProfileImage
            profileImage={user.profilePhotoUrl}
            style={styles.profileImage}
          />
        </View>
      </View>
      <TextInput
        style={styles.searchInput}
        placeholder="   Buscar..."
        placeholderTextColor="#999"
      />
      <ScrollView
        style={styles.chatContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchChats();
            }}
          />
        }
      >
        {chats.map((chat) => (
          <Link
            key={chat.id}
            href={{
              pathname: "/chat/chat-messages",
              params: { chatId: chat.id },
            }}
            style={styles.chatItem}
          >
          <View style={styles.profileChat}>
           <ProfileImage
              profileImage={chat.profileImageUrl}
              style={[styles.profileImage, { marginLeft: 30, left: 20 }]}
            />
          </View>
            <View style={styles.chatText}>
              <Text style={styles.chatTitle}>{chat.name}</Text>
              <Text style={{ maxHeight: 25 }}>
                Último mensaje: {chat.lastMessage || "No hay mensajes aún"}
              </Text>
            </View>
          </Link>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  containerLoading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#white",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    marginTop: "11%",
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  profileButton: {
    borderRadius: 50,
    overflow: "hidden",
  },
  profileImage: {
    width: 40,
    height: 30,
  },
  profileChat:{
    marginLeft: '7%',
    marginTop: '-2%',
  },
  searchInput: {
    height: 40,
    margin: 15,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#E0E0E0",
    color: "#333",
  },
  chatContainer: {
    flex: 1,
  },
  chatItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 15,
    marginVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    
  },
  chatContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
  },
  chatText: {
    paddingLeft: 4,
    flex: 1,
    paddingTop: 22,
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  chatLastMessage: {
    fontSize: 14,
    color: "#666",
  },
  refreshButton: {
    borderColor: "white",
    backgroundColor: "#9074B8",
    padding: 10,
    borderRadius: 5,
  },
  refreshButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default ChatScreen;
