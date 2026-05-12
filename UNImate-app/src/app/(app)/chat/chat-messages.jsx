import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  StyleSheet,
  Platform,
} from "react-native";
import { useAuth } from "../../../context/auth-ctx";
import { useLocalSearchParams, router } from "expo-router";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  addDoc,
  Timestamp,
  setDoc,
  deleteDoc,
  arrayRemove,
  updateDoc,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import { ProfileImage } from "../../../components/ProfileImage";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
  MenuProvider,
} from "react-native-popup-menu";
import { Ionicons } from "@expo/vector-icons";

export default function ChatMessages() {
  const { chatId } = useLocalSearchParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [otherUserData, setOtherUserData] = useState([]);
  const [chatImage, setChatImage] = useState(null);
  const [chatName, setChatName] = useState("");
  const [isGroupChat, setIsGroupChat] = useState(false);

  useEffect(() => {
    fetchChatAndMessages();
  }, [chatId]);

  const fetchUsernamesAndPhotos = async (userIds) => {
    const usernamesAndPhotos = {};
    await Promise.all(
      userIds.map(async (id) => {
        const docRef = doc(FIRESTORE_DB, "users", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const userData = docSnap.data();
          usernamesAndPhotos[id] = {
            username: userData.username,
            profilePhotoUrl: userData.profilePhotoUrl,
          };
        }
      })
    );
    return usernamesAndPhotos;
  };

  const fetchChatAndMessages = async () => {
    const chatDocRef = doc(FIRESTORE_DB, "chats", chatId);
    const chatDoc = await getDoc(chatDocRef);
    if (!chatDoc.exists()) {
      console.log("No such document!");
      return;
    }
    const chatData = chatDoc.data();

    if (chatData.isGroup) {
      setIsGroupChat(true);
      setOtherUserData(null);
      setChatImage(chatData.groupImage);
      setChatName(chatData.name);
    } else {
      const otherUserId = chatData.users.find((id) => id !== user.id);
      const otherUserDoc = await getDoc(
        doc(FIRESTORE_DB, "users", otherUserId)
      );

      setIsGroupChat(false);
      const otherUserData = otherUserDoc.data();
      setOtherUserData(otherUserData);
      setChatImage(otherUserData.profilePhotoUrl);
      setChatName(otherUserData.username);
    }

    const messagesQuery = query(
      collection(chatDocRef, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(messagesQuery, async (snapshot) => {
      const userIds = new Set();
      const messages = snapshot.docs.map((doc) => {
        const data = doc.data();
        userIds.add(data.userId);
        return { ...data, id: doc.id };
      });

      const usernamesAndPhotos = await fetchUsernamesAndPhotos([...userIds]);
      const messagesWithUsernamesAndPhotos = messages.map((msg) => ({
        ...msg,
        username: usernamesAndPhotos[msg.userId].username,
        profilePhotoUrl: usernamesAndPhotos[msg.userId].profilePhotoUrl,
      }));

      setMessages(messagesWithUsernamesAndPhotos);
      setLoading(false);
    });

    return () => unsubscribe();
  };

  const formatTimestamp = (timestamp) => {
    const date = timestamp.toDate();
    return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  const handleSendMessage = async () => {
    if (inputText.trim() === "") {
      return;
    }

    const newMessage = {
      text: inputText,
      timestamp: Timestamp.now(),
      userId: user.id,
      delivered: false,
      received: false,
    };

    setInputText("");

    const docRef = await addDoc(
      collection(FIRESTORE_DB, "chats", chatId, "messages"),
      newMessage
    );

    await setDoc(
      doc(FIRESTORE_DB, "chats", chatId),
      {
        lastMessage: newMessage.text,
        lastMessageTimestamp: newMessage.timestamp,
      },
      {
        merge: true,
      }
    );

    await setDoc(
      doc(FIRESTORE_DB, "chats", chatId, "messages", docRef.id),
      {
        delivered: true,
        received: true,
      },
      {
        merge: true,
      }
    );
  };

  const check = (message) => {
    if (message.delivered === true) {
      if (message.received === true) {
        return <Ionicons name="checkmark-done" size={15} color="#666" />;
      }
      return <Ionicons name="checkmark" size={15} color="#666" />;
    }
  };

  const handleDeleteChat = async () => {
    await deleteDoc(doc(FIRESTORE_DB, "chats", chatId));
    router.push("/chat");
  };

  const handleLeaveGroup = async (userId) => {
    try {
      // Referencia al documento del grupo en Firestore
      const chatDoc = doc(FIRESTORE_DB, "chats", chatId);

      // Quitar al usuario del array de usuarios del grupo
      await updateDoc(chatDoc, {
        users: arrayRemove(userId),
      });

      router.push("/chat");
    } catch (error) {
      alert(
        "Hubo un error al intentar salir del grupo. Por favor, inténtalo de nuevo."
      );
    }
  };

  const handleGoToProfile = (userId) => {
    router.push({
      pathname: "/users/user",
      params: { userId },
    });
  };

  if (loading) {
    return (
      <View style={styles.containerLoading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <MenuProvider>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : -300}
        style={{ flex: 1, backgroundColor: "#faf4ff" }}
      >
        <View style={styles.header}>
          <View style={styles.userInfoContainer}>
            <View style={styles.userInfo}>
              <ProfileImage
                profileImage={chatImage}
                style={styles.profileImage}
              />
            </View>
            <Text style={styles.username}>{chatName}</Text>
          </View>
          <Menu style={styles.menu}>
            <MenuTrigger>
              <View style={styles.menuTriggerContainer}>
                <View style={styles.dot} />
                <View style={styles.dot} />
                <View style={styles.dot} />
              </View>
            </MenuTrigger>
            {isGroupChat ? (
              <MenuOptions optionsContainerStyle={styles.menuOptions}>
                <MenuOption
                  onSelect={() =>
                    router.push({
                      pathname: "/chat/chat-group-members",
                      params: { chatId },
                    })
                  }
                >
                  <Text>Ver usuarios</Text>
                </MenuOption>
                <MenuOption
                  onSelect={() => handleLeaveGroup(user.id)}
                  text="Salir del grupo"
                />
              </MenuOptions>
            ) : (
              <MenuOptions optionsContainerStyle={styles.menuOptions}>
                <MenuOption
                  onSelect={() => handleGoToProfile(otherUserData.id)}
                >
                  <Text>Ir al perfil</Text>
                </MenuOption>
                <MenuOption onSelect={handleDeleteChat} text="Eliminar chat" />
              </MenuOptions>
            )}
          </Menu>
        </View>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "column",
                alignItems: item.userId === user.id ? "flex-end" : "flex-start",
                alignSelf: item.userId === user.id ? "flex-end" : "flex-start",
                marginLeft: item.userId === user.id ? 10 : 0,
                marginRight: item.userId === user.id ? 0 : 10,
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  flexDirection:
                    item.userId !== user.id ? "row" : "row-reverse",
                  alignItems: "flex-start",
                  marginLeft: item.userId !== user.id ? 10 : 0,
                }}
              >
                {item.userId !== user.id && (
                  <ProfileImage
                    profileImage={item.profilePhotoUrl}
                    height={30}
                    width={30}
                    style={styles.profileImageSmall}
                  />
                )}

                <View
                  style={{
                    backgroundColor:
                      item.userId === user.id ? "#A66BBC" : "#1B5BDB",
                    borderRadius: 20,
                    padding: 10,
                    marginRight: item.userId !== user.id ? 0 : 10,
                    marginLeft: item.userId !== user.id ? 5 : 0,
                  }}
                >
                  {item.userId !== user.id && isGroupChat && (
                    <Text>{item.username}</Text>
                  )}
                  <Text style={{ color: "#fff" }}>{item.text}</Text>
                </View>
              </View>

              <View
                style={[
                  styles.timestampContainer,
                  item.userId === user.id
                    ? styles.timestampContainerRight
                    : styles.timestampContainerLeft,
                ]}
              >
                <Text style={styles.timestamp}>
                  {formatTimestamp(item.timestamp)}
                </Text>
                {item.userId === user.id && check(item)}
              </View>
            </View>
          )}
        />
        <View style={styles.inputContainer}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Escribe tu mensaje..."
            style={styles.input}
            placeholderTextColor="#ccc"
          />
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleSendMessage}
          >
            <View style={styles.arrowContainer}>
              <Ionicons name="arrow-redo" size={22} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </MenuProvider>
  );
}

const styles = StyleSheet.create({
  arrowContainer: {
    backgroundColor: "#8662b9",
    borderRadius: 50,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  containerLoading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#faf4ff",
  },
  header: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  userInfoContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuTriggerContainer: {
    width: 24,
    height: 24,
    backgroundColor: "#000",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 4,
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
    marginVertical: 1,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 25,
  },
  profileImageSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  username: {
    fontWeight: "bold",
    color: "#000",
    marginTop: 5,
  },
  menu: {
    position: "absolute",
    right: 10,
  },
  menuOptions: {
    marginTop: -55,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    backgroundColor: "#333",
    borderRadius: 25,
    margin: 10,
  },
  input: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    borderWidth: 0,
    borderColor: "#ccc",
    borderRadius: 25,
    backgroundColor: "#333",
    color: "#fff",
  },
  iconButton: {
    padding: 5,
    marginLeft: 5,
  },

  timestamp: {
    fontSize: 12,
    color: "#666",
  },
  timestampContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  timestampContainerRight: {
    alignSelf: "flex-end",
    marginRight: 10,
  },
  timestampContainerLeft: {
    alignSelf: "flex-end",
    marginLeft: 10,
  },
  studiesContainer: {
    padding: 10,
    backgroundColor: "#f0eaff",
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  studiesLabel: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#8c4ed6",
    marginBottom: 5,
  },
  studiesContent: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  studiesText: {
    fontSize: 16,
    color: "#6c6c6c",
  },
});
