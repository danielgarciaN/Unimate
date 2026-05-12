import { useEffect, useState } from "react";
import {
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import PostItem from "../../../components/PostItem";
import { CommentItem } from "../../../components/CommentItem";
import NewComment from "../../../components/NewComment";
import { FIRESTORE_DB } from "../../../firebase/config";
import {
  doc,
  getDoc,
  getDocs,
  collection,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/auth-ctx";

function PostComments() {
  const { postId } = useLocalSearchParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPostAndComments = async () => {
    const postDoc = await getDoc(doc(FIRESTORE_DB, "posts", postId));
    const postData = postDoc.data();

    const commentsQuery = query(
      collection(postDoc.ref, "comments"),
      orderBy("createdAt", "desc")
    );
    const commentsSnapshot = await getDocs(commentsQuery);
    const commentsData = commentsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setPost(postData);
    setComments(commentsData);
    setLoading(false);
  };

  useEffect(() => {
    fetchPostAndComments();
  }, [postId]);

  useEffect(() => {
    const commentsRef = collection(FIRESTORE_DB, "posts", postId, "comments");
    const commentsQuery = query(commentsRef, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      const newComments = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setComments(newComments);
    });

    return () => unsubscribe();
  }, [postId]);

  if (loading) {
    return (
      <View style={styles.containerLoading}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 100}
    >
      <PostItem post={post} showComment={false} />
      <Text style={styles.texts}>Comentarios</Text>
      <FlatList
        style={styles.scrollView}
        data={comments}
        renderItem={({ item }) => (
          <CommentItem userId={item.userId} text={item.text} />
        )}
        keyExtractor={(item) => item.id}
      />
      <NewComment postId={postId} userId={user.id} />
    </KeyboardAvoidingView>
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
    backgroundColor: "#faf4ff",
  },
  scrollView: {
    flex: 1,
  },
  texts: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: "5%",
    marginLeft: "7%",
    marginTop: "3%",
  },
});

export default PostComments;
