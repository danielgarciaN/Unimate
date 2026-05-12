import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/auth-ctx";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { router } from "expo-router";

const StartChatButton = ({ friendId }) => {
  const { user } = useAuth();

  const checkExistingChat = async () => {
    const chatsQuery = query(
      collection(FIRESTORE_DB, "chats"),
      where("users", "array-contains", user.id)
    );

    const querySnapshot = await getDocs(chatsQuery);
    const existingChat = querySnapshot.docs.find((doc) => {
      const data = doc.data();
      return data.users.length === 2 && data.users.includes(friendId);
    });

    return existingChat ? existingChat.id : null;
  };

  const createChat = async () => {
    try {
      const newChat = {
        created_at: new Date(), // Guarda la fecha actual como timestamp
        lastMessage: "", // Mensaje inicial vacío o puedes definir un mensaje de bienvenida
        users: [user.id, friendId], // IDs de los usuarios en el chat
      };

      // Añade el nuevo chat a Firestore
      const docRef = await addDoc(collection(FIRESTORE_DB, "chats"), newChat);

      return docRef.id; // Devuelve el ID del nuevo chat
    } catch (error) {
      alert("Error al crear el chat:", error);
    }
  };

  const handleStartChat = async () => {
    const existingChatId = await checkExistingChat();
    if (existingChatId) {
      router.push({
        pathname: "/chat/chat-messages",
        params: { chatId: existingChatId },
      });
      return;
    }

    const chatId = await createChat();
    if (chatId) {
      router.push({
        pathname: "/chat/chat-messages",
        params: { chatId },
      });
      return;
    }
  };

  return (
    <TouchableOpacity onPress={handleStartChat} style={styles.button}>
      <Ionicons name="chatbubble-ellipses-outline" size={20} color="white" />
      <Text style={styles.text}>Chat</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    backgroundColor: "#9074B8",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    borderRadius: 20,
  },
  text: {
    marginLeft: 5,
    color: "white",
    fontSize: 16,
  },
});

export default StartChatButton;
