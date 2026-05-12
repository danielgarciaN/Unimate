import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import ProfileImage from "./ProfileImage";
import { Ionicons } from "@expo/vector-icons";

const NewComment = ({ postId, userId }) => {
  const [text, setText] = useState("");

  const submitComment = async () => {
    if (!text) {
      alert("Por favor, escribe un comentario");
      return;
    }
    
    const comment = {
      userId,
      text: text,
      createdAt: serverTimestamp(),
    };
    await addDoc(
      collection(FIRESTORE_DB, "posts", postId, "comments"),
      comment
    );
    setText("");
  };

  return (
    <View style={styles.commentInputContainer}>
      <TextInput
        value={text}
        onChangeText={setText}
        style={styles.commentInput}
        placeholder="Escribe un comentario..."
        placeholderTextColor="#666"
      />
      <TouchableOpacity onPress={submitComment} style={styles.sendButton}>
        <Ionicons name="send" size={24} color="#9074B8" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  commentInputContainer: {
    flexDirection: "row",
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    backgroundColor: "#fff",
    alignItems: "center", // Ensure all items in the container align vertically
    paddingBottom: "7%",
    
  },
  commentInput: {
    flex: 1,
    height: 40,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 15,
  },
  sendButton: {
    padding: 10,
  },
});

export default NewComment;
