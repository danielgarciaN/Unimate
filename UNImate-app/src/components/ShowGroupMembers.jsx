import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { doc, getDoc } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { router } from "expo-router";

export default function ShowGroupMembers({ chatId }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      const chatRef = doc(FIRESTORE_DB, "chats", chatId);
      const chatSnap = await getDoc(chatRef);
      if (chatSnap.exists()) {
        const userIds = chatSnap.data().users;
        const userDocs = await Promise.all(
          userIds.map((userId) => getDoc(doc(FIRESTORE_DB, "users", userId)))
        );
        setMembers(
          userDocs
            .map((userDoc) =>
              userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } : null
            )
            .filter(Boolean)
        );
      }
      setLoading(false);
    };

    fetchMembers();
  }, [chatId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!members.length) {
    return (
      <View style={styles.container}>
        <Text>No members found.</Text>
      </View>
    );
  }

  const handlePressUser = (userId) => {
    router.push({
      pathname: `/users/user`,
      params: { userId },
    });
  };

  return (
    <FlatList
      data={members}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.memberItem}
          onPress={() => handlePressUser(item.id)}
        >
          <Text>{item.username || "No username available"}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  memberItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});
