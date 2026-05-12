import { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { collection, where, getDocs, query } from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import { useAuth } from "../../../context/auth-ctx";
import RecommendedUser from "../../../components/RecommendedUser";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function Recommendator() {
  const { user } = useAuth();
  const [filteredUsers, setFilteredUsers] = useState(null);
  const [recommendedUsers, setRecommendedUsers] = useState(null);
  const [currentUser, setCurrentUser] = useState(0);

  useEffect(() => {
    const fetchFilteredUsers = async () => {
      try {
        const colRef = collection(FIRESTORE_DB, "users");
        const q = query(
          colRef,
          where("portal", "==", true),
          where("recommendatorForm", "==", true)
        );
        const querySnapshot = await getDocs(q);
        const users = [];
        querySnapshot.forEach((doc) => {
          if (
            doc.id != user.id &&
            !(user.friends || []).includes(doc.id) &&
            (user.preferences.genre == "cualquiera" ||
              user.preferences.genre == doc.data().genre) &&
            doc.data().age >= user.preferences.minAge &&
            doc.data().age <= user.preferences.maxAge &&
            (user.preferences.studies == "todos" ||
              (user.preferences.studies == "universidad" &&
                user.university == doc.data().university) ||
              (user.preferences.studies == "facultad" &&
                user.faculty == doc.data().faculty) ||
              (user.preferences.studies == "grado" &&
                user.degree == doc.data().degree))
          ) {
            users.push({ id: doc.id, ...doc.data() });
          }
        });
        setFilteredUsers(users);
      } catch (error) {
        console.error("Error al cargar los usuarios:", error);
      }
    };

    fetchFilteredUsers();
  }, []);

  useEffect(() => {
    const cosineSimilarity = (vecA, vecB) => {
      const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
      const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
      const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
      return dotProduct / (magnitudeA * magnitudeB);
    };

    const createVector = (hobbies) => {
      const vector = [];
      for (const hobby of hobbies) {
        if (hobby.selected) {
          vector.push(1);
        } else {
          vector.push(0);
        }
      }
      return vector;
    };

    const orderUsers = async () => {
      try {
        const userVector = createVector(user.preferences.hobbies);
        const similarities = filteredUsers.map((newUser) => ({
          newUser,
          similarity: cosineSimilarity(
            userVector,
            createVector(newUser.preferences.hobbies)
          ),
        }));
        similarities.sort((a, b) => b.similarity - a.similarity);
        setRecommendedUsers(
          similarities.map((similarity) => similarity.newUser)
        );
      } catch (error) {
        console.error("Error al ordenar los usuarios:", error);
      }
    };

    if (filteredUsers) {
      orderUsers();
    }
  }, [filteredUsers]);

  const showNextUser = async () => {
    setCurrentUser(currentUser + 1);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      {recommendedUsers ? (
        currentUser < recommendedUsers.length ? (
          <RecommendedUser
            user={recommendedUsers[currentUser]}
            onPress={showNextUser}
          />
        ) : (
          <Text>No hay más usuarios</Text>
        )
      ) : (
        <Text>Calculando</Text>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#faf4ff",
  },
});
