import React from "react";
import { Button, View } from "react-native";
import firebase from "firebase";

function CreateChat({ currentUserId }) {
  const createChat = async (user1Id, user2Id) => {
    try {
      await firebase
        .firestore()
        .collection("chats")
        .add({
          participants: [user1Id, user2Id],
          messages: [],
        });
    } catch (error) {
      console.error("Error creating chat:", error);
    }
  };

  return <View>{/* No necesitamos renderizar nada aquí */}</View>;
}

export default CreateChat;
