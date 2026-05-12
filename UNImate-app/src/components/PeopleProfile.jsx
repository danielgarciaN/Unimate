import { useState, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
  arrayUnion,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import Dialog from "react-native-dialog";
import { Ionicons } from "@expo/vector-icons";
import PostItem from "./PostItem";

export const PeopleProfile = ({ userId, currentUser }) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [friendMessage, setFriendMessage] = useState("");
  const [alreadyRequested, setAlreadyRequested] = useState(false);
  const [headerColor, setHeaderColor] = useState("#8662b9"); // Default color
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!userId) return;

    const fetchUserData = async () => {
      const userRef = doc(FIRESTORE_DB, "users", userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        setUserProfile(userData);
        if (userData.headerColor) {
          setHeaderColor(userData.headerColor);
        }
      } else {
        alert("No such user!");
      }
      setLoading(false);
    };

    fetchUserData();

    const checkFriendRequest = async () => {
      try {
        const requestRefAB = doc(
          FIRESTORE_DB,
          "friend_requests",
          `${currentUser.id}_${userId}`
        );
        const requestRefBA = doc(
          FIRESTORE_DB,
          "friend_requests",
          `${userId}_${currentUser.id}`
        );

        const requestSnapAB = await getDoc(requestRefAB);
        const requestSnapBA = await getDoc(requestRefBA);

        if (
          (requestSnapAB.exists() &&
            (requestSnapAB.data().status === "pending" ||
              requestSnapAB.data().status === "accepted")) ||
          (requestSnapBA.exists() && requestSnapBA.data().status === "accepted")
        ) {
          setAlreadyRequested(true);
        }
      } catch (error) {
        alert(error);
      }
    };

    if (currentUser && userId) {
      checkFriendRequest();
    }

    const fetchPostsUser = async () => {
      try {
        setLoading(true);
        const postsRef = collection(FIRESTORE_DB, "posts");
        const userPostsQuery = query(postsRef, where("userId", "==", userId));
        const userPostsSnapshot = await getDocs(userPostsQuery);
        const userPosts = userPostsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPosts(userPosts);
      } catch (error) {
        console.error("Error fetching user posts: ", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPostsUser();
  }, [userId, currentUser]);

  const handleAddFriend = () => {
    if (alreadyRequested) {
      alert("You have already sent a friend request to this user.");
      return;
    }
    setDialogVisible(true);
  };

  const handleCancel = () => {
    setDialogVisible(false);
    setFriendMessage("");
  };

  const handleSend = async () => {
    try {
      if (!friendMessage) {
        alert("Please write a message for your friend request.");
        return;
      }

      const recipientToSenderRequestRef = doc(
        FIRESTORE_DB,
        "friend_requests",
        `${userId}_${currentUser.id}`
      );
      const recipientToSenderRequestSnap = await getDoc(
        recipientToSenderRequestRef
      );

      if (
        recipientToSenderRequestSnap.exists() &&
        recipientToSenderRequestSnap.data().status === "pending"
      ) {
        await acceptFriendRequest(recipientToSenderRequestSnap.data());
        return;
      }

      const senderToRecipientRequestRef = doc(
        FIRESTORE_DB,
        "friend_requests",
        `${currentUser.id}_${userId}`
      );
      await setDoc(senderToRecipientRequestRef, {
        from: currentUser.id,
        to: userId,
        message: friendMessage,
        status: "pending",
        timestamp: serverTimestamp(),
      });

      setAlreadyRequested(true);
      alert("Friend request sent successfully!");
    } catch (error) {
      alert("Failed to send friend request.");
    } finally {
      setFriendMessage("");
      setDialogVisible(false);
    }
  };

  const acceptFriendRequest = async (request) => {
    const requestRef = doc(FIRESTORE_DB, "friend_requests", request.id);
    await updateDoc(requestRef, {
      status: "accepted",
    });

    if (!user.friends) {
      user.friends = [];
    }
    user.friends.push(request.from);

    const userRef = doc(FIRESTORE_DB, "users", user.id);
    await updateDoc(userRef, {
      friends: arrayUnion(request.from),
    });

    const fromUserRef = doc(FIRESTORE_DB, "users", request.from);
    await updateDoc(fromUserRef, {
      friends: arrayUnion(user.id),
    });

    setRequests((prevRequests) =>
      prevRequests.filter((r) => r.id !== request.id)
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <>
      {userProfile ? (
        <View style={styles.flexContainer}>
          <ScrollView style={styles.scrollViewContent}>
            <View style={[styles.header, { backgroundColor: headerColor }]}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={30} color="#ffffff" />
              </TouchableOpacity>
            </View>

            <View style={styles.profileSection}>
              <View style={styles.profileImageContainer}>
                {userProfile.profilePhotoUrl ? (
                  <Image
                    source={{ uri: userProfile.profilePhotoUrl }}
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.defaultProfileImageContainer}>
                    <Ionicons name="person" size={80} color="#fff" />
                  </View>
                )}
              </View>
              <Text style={styles.name}>{userProfile.username}</Text>

              <Text style={styles.friends}>
                {userProfile.friends
                  ? userProfile.friends.length === 1
                    ? "1 amigo"
                    : `${userProfile.friends.length} amigos`
                  : "0 amigos"}
              </Text>

              {!alreadyRequested && (
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={handleAddFriend}
                >
                  <Text style={styles.editButtonText}>Añadir amigo</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.descriptionText}>
              {userProfile.description
                ? userProfile.description
                : "No hay descripción disponible."}
            </Text>

            <View style={styles.infoContainer}>
              {userProfile.location ? (
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={24} color="#000" />
                  <Text style={styles.description}>{userProfile.location}</Text>
                </View>
              ) : null}

              {userProfile.degree ? (
                <View style={styles.infoRow}>
                  <Ionicons name="school-outline" size={24} color="#000" />
                  <Text style={styles.description}>{userProfile.degree}</Text>
                </View>
              ) : null}

              {userProfile.university ? (
                <View style={styles.infoRow}>
                  <Ionicons name="business-outline" size={24} color="#000" />
                  <Text style={styles.description}>
                    {userProfile.university}
                  </Text>
                </View>
              ) : (
                <View style={styles.infoRow}>
                  <Ionicons name="business-outline" size={24} color="#000" />
                  <Text style={styles.description}>
                    No hay estudios disponibles.
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.postSection}>
              <Text style={styles.postText}>Publicaciones</Text>
              {posts.length === 0 ? (
                <View>
                  <Text>No hay publicaciones disponibles</Text>
                </View>
              ) : (
                <View>
                  {posts.map((post) => (
                    <PostItem key={post.id} post={post} showComment={true} />
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          <Dialog.Container visible={dialogVisible}>
            <Dialog.Title>Solicitud de Amistad</Dialog.Title>
            <Dialog.Description>
              Escribe un mensaje para enviar con tu solicitud de amistad.
            </Dialog.Description>
            <Dialog.Input
              placeholder="Escribe tu mensaje aqui..."
              onChangeText={setFriendMessage}
              value={friendMessage}
            />
            <Dialog.Button label="Cancelar" onPress={handleCancel} />
            <Dialog.Button label="Enviar" onPress={handleSend} />
          </Dialog.Container>
        </View>
      ) : (
        <View style={styles.container}>
          <Text>No user data found.</Text>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
    backgroundColor: "#faf4ff",
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  profileImageContainer: {
    alignItems: "center",
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 5,
    borderColor: "#faf4ff",
  },
  defaultProfileImageContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#CCC",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 5,
    borderColor: "#faf4ff",
  },
  container: {
    flex: 1,
    backgroundColor: "#faf4ff",
  },
  profileSection: {
    alignItems: "center",
    padding: 20,
  },
  name: {
    fontSize: 20,
    marginBottom: 5,
    marginTop: "4%",
  },
  friends: {
    fontSize: 16,
    color: "#6c6c6c",
    marginBottom: 10,
  },
  editButton: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  editButtonText: {
    color: "#ffffff",
    fontSize: 16,
  },
  infoSection: {
    padding: 20,
    alignItems: "center",
  },
  infoText: {
    fontSize: 16,
    textAlign: "center",
    margin: 10,
  },
  notAvailable: {
    padding: 10,
    backgroundColor: "#e0e0e0",
    borderRadius: 20,
  },
  notAvailableText: {
    fontSize: 16,
    color: "#000000",
  },
  optionSection: {
    backgroundColor: "#E5D7F0",
    borderRadius: 10,
    borderColor: "#8662b9",
    borderWidth: 1,
    overflow: "hidden",
    margin: "3%",
    marginLeft: "7%",
    marginRight: "7%",
  },
  optionButtonClose: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: "transparent",
  },
  separator: {
    height: 1,
    backgroundColor: "#8662b9",
    width: "85%",
    alignSelf: "flex-end",
    marginTop: -1,
  },
  optionButtonDelete: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: "transparent",
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    marginLeft: "5%",
    color: "#8662b9",
    fontWeight: "bold",
  },
  icon: {
    color: "#8662b9",
  },
  header: {
    height: 200,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "-24%",
  },
  postText: {
    fontWeight: "bold",
    fontSize: 16,
    left: 20,
    marginBottom: 5,
    color: "#b695c0",
  },
  backButton: {
    position: "absolute",
    top: "25%",
    left: "5%",
  },
  colorButton: {
    position: "absolute",
    top: "25%",
    right: "5%",
  },
  description: {
    fontSize: 14,
    color: "#000",
    marginLeft: "3%",
    textAlign: "center",
  },
  descriptionText: {
    fontSize: 16,
    color: "#000",
    marginBottom: 10,
    textAlign: "center",
    paddingLeft: "7%",
    paddingRight: "7%",
  },
  infoContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 19,
    margin: 16,
    marginHorizontal: "5%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  editStudiesButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    alignSelf: "center",
  },
  editStudiesText: {
    fontSize: 16,
    color: "#8c4ed6",
    marginLeft: 5,
  },
});
