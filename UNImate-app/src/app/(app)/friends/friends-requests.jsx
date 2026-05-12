import { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import {
  doc,
  getDocs,
  updateDoc,
  arrayUnion,
  collection,
  query,
  where,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import { useAuth } from "../../../context/auth-ctx";
import { FriendRequestCard } from "../../../components/FriendRequestCard";

export default function FriendRequests() {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user) return;

      const q = query(
        collection(FIRESTORE_DB, "friend_requests"),
        where("to", "==", user.id),
        where("status", "==", "pending")
      );
      const querySnapshot = await getDocs(q);
      const fetchedRequests = [];

      querySnapshot.forEach(async (doc) => {
        fetchedRequests.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      setRequests(fetchedRequests);
      setLoading(false);
    };

    fetchRequests();
  }, [user]);

  const handleAccept = async (request) => {
    // Update the friend request status to 'accepted'
    const requestRef = doc(FIRESTORE_DB, "friend_requests", request.id);
    await updateDoc(requestRef, {
      status: "accepted",
    });

    // Add to current user's friends list
    if (!user.friends) {
      user.friends = [];
    }
    user.friends.push(request.from);

    const userRef = doc(FIRESTORE_DB, "users", user.id);
    await updateDoc(userRef, {
      friends: arrayUnion(request.from),
    });

    // Optionally, add the current user to the requester's friends list
    const fromUserRef = doc(FIRESTORE_DB, "users", request.from);
    await updateDoc(fromUserRef, {
      friends: arrayUnion(user.id),
    });

    // Update local state to remove the accepted request
    setRequests((prevRequests) =>
      prevRequests.filter((r) => r.id !== request.id)
    );
  };

  const handleDecline = async (request) => {
    // Update the friend request status to 'declined'
    const requestRef = doc(FIRESTORE_DB, "friend_requests", request.id);
    await updateDoc(requestRef, {
      status: "declined",
    });

    // Update local state to remove the declined request
    setRequests((prevRequests) =>
      prevRequests.filter((r) => r.id !== request.id)
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading friend requests...</Text>
      </View>
    );
  }

  if (requests.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No friend requests available.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={requests}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <FriendRequestCard
          request={item}
          onAccept={handleAccept}
          onDecline={handleDecline}
        ></FriendRequestCard>
      )}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    width: "100%",
  },
});
