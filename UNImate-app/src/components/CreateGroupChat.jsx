import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../context/auth-ctx";
import { router } from "expo-router";

function CreateGroupChat() {
  const { user } = useAuth();
  const [groupName, setGroupName] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    const db = getFirestore();
    if (!user.friends || user.friends.length === 0) {
      setAllUsers([]);
      return;
    }
    const usersCollection = collection(db, "users");
    try {
      const querySnapshot = await getDocs(
        query(usersCollection, where("id", "in", user.friends))
      );
      const users = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((u) => u.id !== user.id); // Excluir al usuario actual
      setAllUsers(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      alert("Failed to fetch users.");
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers((prevUsers) => {
      if (prevUsers.includes(userId)) {
        // Si el usuario ya está seleccionado, lo quitamos
        return prevUsers.filter((id) => id !== userId);
      } else {
        // Si el usuario no está seleccionado, lo agregamos
        return [...prevUsers, userId];
      }
    });
  };

  const handleCreateGroupChat = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) {
      alert("Please enter a group name and select at least one member.");
      return;
    }
    const db = getFirestore();
    const chatRef = collection(db, "chats");
    try {
      const chatGroupCreated = await addDoc(chatRef, {
        name: groupName,
        users: [user.id, ...selectedUsers],
        isGroup: true,
        created: new Date(),
      });

      if (chatGroupCreated.id) {
        router.push({
          pathname: "/chat/chat-messages",
          params: { chatId: chatGroupCreated.id },
        });
      }
    } catch (error) {
      console.error("Error creating group chat: ", error);
      alert("Error creating group chat.");
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Nombre del grupo..."
        value={groupName}
        onChangeText={setGroupName}
        style={styles.input}
      />
      <FlatList
        data={allUsers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => handleSelectUser(item.id)}
            style={
              selectedUsers.includes(item.id)
                ? styles.selectedUser
                : styles.user
            }
          >
            <Text
              style={
                selectedUsers.includes(item.id)
                  ? styles.selectedUserText
                  : styles.userText
              }
            >
              {item.username}
            </Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        disabled={loading}
        onPress={handleCreateGroupChat}
        style={styles.button}
      >
        <Text style={styles.buttonTitle}>Crear chat grupal</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#faf4ff",
  },
  input: {
    backgroundColor: "#fff", // Fondo blanco
    borderColor: "#ddd", // Color del borde ligeramente gris
    borderRadius: 10, // Bordes redondeados
    padding: 15, // Espaciado interno para el texto
    fontSize: 12, // Tamaño de fuente
    color: "#000", // Color de fuente
    elevation: 10, // Sombreado sutil para Android
    shadowColor: "#000", // Color de la sombra para iOS
    shadowOffset: { width: 0, height: 2 }, // Desplazamiento de la sombra para iOS
    shadowOpacity: 0.1, // Opacidad de la sombra para iOS
    shadowRadius: 2, // Radio de la sombra para iOS
    marginBottom: 20, // Espaciado debajo de cada entrada de texto
    marginTop: 10,
  },
  selectedUserText: {
    color: "#fff",
    fontSize: 18,
  },
  userText: {
    color: "#000",
    fontSize: 18,
  },
  user: {
    padding: 10,
    fontSize: 18,
    backgroundColor: "white",
  },
  selectedUser: {
    padding: 10,
    fontSize: 18,
    backgroundColor: "#b4a2cd", // Un color claro como el azul claro puede indicar selección
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 100,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: 250,
    alignSelf: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default CreateGroupChat;
