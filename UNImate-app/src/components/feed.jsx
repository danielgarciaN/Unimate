import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import PostItem from "./PostItem";
import { FIRESTORE_DB } from "../firebase/config";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  getDoc,
  where,
  orderBy,
} from "firebase/firestore";

export default function FeedComponent({ userId, category }) {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);

  // Función para obtener las publicaciones
  const fetchPosts = async () => {
    let postsCollection = collection(FIRESTORE_DB, "posts");

    let postsQuery;

    if (category === "destacadas") {
      postsQuery = query(
        postsCollection,
        where("highlighted", "==", true),
        orderBy("timestamp", "desc")
      );
    } else if (category) {
      postsQuery = query(
        postsCollection,
        where("category", "==", category),
        orderBy("timestamp", "desc")
      );
    } else {
      postsQuery = query(postsCollection, orderBy("timestamp", "desc"));
    }

    const postsSnapshot = await getDocs(postsCollection);
    const promises = postsSnapshot.docs.map(async (document) => {
      const data = document.data();
      const id = data.userId;
      const usersRef = collection(FIRESTORE_DB, "users");
      const docRef = doc(usersRef, id);
      const firestoreDocument = await getDoc(docRef);
      const userData = firestoreDocument.data();

      return { id: document.id, user: userData, ...data };
    });

    const formattedPosts = await Promise.all(promises);

    // Filtrar las publicaciones por categoría
    const filteredPosts = formattedPosts.filter((post) => {
      if (category === "destacadas") {
        return post.highlighted;
      }
      return !category || post.category === category;
    });

    setPosts(filteredPosts);
    setLoading(false);
  };

  // Cargar las publicaciones al montar el componente
  useEffect(() => {
    fetchPosts();
  }, [category]);

  // Función para eliminar una publicación
  const handleDeletePost = async (postId) => {
    try {
      await deleteDoc(doc(FIRESTORE_DB, "posts", postId));
      // Actualizar las publicaciones después de eliminar
      await fetchPosts();
    } catch (error) {
      alert(error);
    }
  };

  // Función para destacar/desmarcar una publicación
  const toggleHighlightPost = async (postId, isHighlighted) => {
    try {
      const postRef = doc(FIRESTORE_DB, "posts", postId);
      await updateDoc(postRef, { highlighted: isHighlighted });
      // Actualizar las publicaciones después de destacar/desmarcar
      await fetchPosts();
    } catch (error) {
      console.error("Error al destacar/desmarcar la publicación:", error);
    }
  };

  // Función para manejar los "me gusta"
  const handleReactionPost = async (postId, currentReactions, newReaction) => {
    try {
      const postRef = doc(FIRESTORE_DB, "posts", postId);
      const postSnapshot = await getDoc(postRef);
      const currentReactions = postSnapshot.data().reactions || {};

      // Actualiza la reacción del usuario
      const updatedReactions = {
        ...currentReactions,
        [userId]: newReaction, // Aquí es donde se utiliza userId
      };

      await updateDoc(postRef, { reactions: updatedReactions });
      // Actualizar las publicaciones después de reaccionar
      await fetchPosts();
    } catch (error) {
      alert(error);
    }
  };

  if (loading) {
    return (
      <View style={styles.containerLoading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <PostItem
          post={item}
          onDelete={() => handleDeletePost(item.id)}
          onHighlight={(postId, isHighlighted) =>
            toggleHighlightPost(postId, isHighlighted)
          }
          onLike={(postId, currentReactions, newReaction) =>
            handleReactionPost(postId, currentReactions, newReaction)
          }
          showComment={true}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  containerLoading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
