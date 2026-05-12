import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
} from "react-native";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/auth-ctx";
import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import { FIRESTORE_DB } from "../../../firebase/config";
import PostItem from "../../../components/PostItem";

export default function PerfilTabScreen() {
  const { routeBack } = useLocalSearchParams();

  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [headerColor, setHeaderColor] = useState("#8662b9"); // Default color
  const [modalVisible, setModalVisible] = useState(false);
  const [red, setRed] = useState(134);
  const [green, setGreen] = useState(98);
  const [blue, setBlue] = useState(185);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const loadHeaderColor = async () => {
      try {
        const userRef = doc(FIRESTORE_DB, "users", user.id);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.headerColor) {
            setHeaderColor(userData.headerColor);
            const [r, g, b] = userData.headerColor.match(/\d+/g).map(Number);
            setRed(r);
            setGreen(g);
            setBlue(b);
          }
        }
      } catch (error) {
        console.error("Error loading header color: ", error);
      }
    };

    loadHeaderColor();
  }, [user.id]);

  const profileEditPress = () => {
    router.push("/users/profile-editor");
  };

  const onSignOutPress = async () => {
    setLoading(true);
    try {
      await signOut();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Cargando perfil...</Text>
      </View>
    );
  }

  const handleColorChange = async (red, green, blue) => {
    const color = `rgb(${Math.floor(red)}, ${Math.floor(green)}, ${Math.floor(
      blue
    )})`;
    setHeaderColor(color);
    try {
      const userRef = doc(FIRESTORE_DB, "users", user.id);
      await updateDoc(userRef, { headerColor: color });
    } catch (error) {
      console.error("Error saving header color: ", error);
    }
  };

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const postsRef = collection(FIRESTORE_DB, "posts");
      const userPostsQuery = query(postsRef, where("userId", "==", user.id));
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

  useEffect(() => {
    fetchUserPosts();
  }, []);

  const handleDeletePost = async (postId) => {
    try {
      await deleteDoc(doc(FIRESTORE_DB, "posts", postId));
      // Actualizar las publicaciones después de eliminar
      await fetchUserPosts();
    } catch (error) {
      alert(error);
    }
  };

  return (
    <View style={styles.flexContainer}>
      <ScrollView styles={styles.scrollViewContent}>
        <View style={[styles.header, { backgroundColor: headerColor }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() =>
              routeBack
                ? router.push(routeBack)
                : router.canGoBack()
                ? router.back()
                : null
            }
          >
            <Ionicons name="arrow-back" size={30} color="#ffffff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.colorButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="color-palette-outline" size={30} color="#ffffff" />
          </TouchableOpacity>
        </View>
        <View style={styles.profileSection}>
          <View style={styles.profileImageContainer}>
            {user.profilePhotoUrl ? (
              <Image
                source={{ uri: user.profilePhotoUrl }}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.defaultProfileImageContainer}>
                <Ionicons name="person" size={80} color="#fff" />
              </View>
            )}
          </View>
          <Text style={styles.name}>{user.fullName}</Text>

          <Link
            href={{
              pathname: "/friends/friends-list",
            }}
          >
            <Text style={styles.friends}>
              {user.friends
                ? user.friends.length === 1
                  ? "1 amigo"
                  : `${user.friends.length} amigos`
                : "0 amigos"}
            </Text>
          </Link>

          <TouchableOpacity
            style={styles.editButton}
            disabled={loading}
            onPress={profileEditPress}
          >
            <Text style={styles.editButtonText}>Editar perfil</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.descriptionText}>
          {user.description
            ? user.description
            : "No hay descripción disponible."}
        </Text>

        <View style={styles.infoContainer}>
          {user.location ? (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={24} color="#000" />
              <Text style={styles.description}>{user.location}</Text>
            </View>
          ) : null}

          {user.degree ? (
            <View style={styles.infoRow}>
              <Ionicons name="school-outline" size={24} color="#000" />
              <Text style={styles.description}>{user.degree}</Text>
            </View>
          ) : null}

          {user.university ? (
            <View style={styles.infoRow}>
              <Ionicons name="business-outline" size={24} color="#000" />
              <Text style={styles.description}>{user.university}</Text>
            </View>
          ) : (
            <View style={styles.infoRow}>
              <Ionicons name="business-outline" size={24} color="#000" />
              <Text style={styles.description}>
                Indica tus estudios! Se te añadirá al chat grupal.
              </Text>
            </View>
          )}

          <Link
            style={styles.editStudiesButton}
            href={{
              pathname: "/users/education-selector",
            }}
          >
            <Text style={styles.editStudiesText}>Editar Estudios</Text>
            <Ionicons name="create-outline" size={20} color="#8c4ed6" />
          </Link>
        </View>
        <View style={styles.optionSection}>
          <TouchableOpacity
            style={styles.optionButtonClose}
            disabled={loading}
            onPress={onSignOutPress}
          >
            <Ionicons name="exit-outline" size={24} color="#8662b9" />
            <Text style={styles.optionText}>
              {loading ? "Loading..." : "Cerrar sesión"}
            </Text>
            <Ionicons name="arrow-forward" size={24} color="#8662b9" />
          </TouchableOpacity>
          <View style={styles.separator} />
          <TouchableOpacity
            style={styles.optionButtonDelete}
            disabled={loading}
            onPress={onSignOutPress}
          >
            <Ionicons name="trash-bin-outline" size={22} color="#8662b9" />
            <Text style={styles.optionText}>
              {loading ? "Loading..." : "Eliminar Cuenta"}
            </Text>
            <Ionicons name="arrow-forward" size={24} color="#8662b9" />
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.postText}>Tus publicaciones</Text>
          {posts.length === 0 ? (
            <View>
              <Text style={{ marginLeft: "7%", marginTop: "2%" }}>
                No hay publicaciones disponibles
              </Text>
            </View>
          ) : (
            <View>
              {posts.map((post) => (
                <PostItem
                  key={post.id}
                  post={post}
                  onDelete={() => handleDeletePost(post.id)}
                  showComment={true}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.colorPickerLabel}>
              Selecciona el color del encabezado:
            </Text>
            <Text>Rojo</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              value={red}
              onValueChange={(value) => {
                setRed(value);
                handleColorChange(value, green, blue);
              }}
              minimumTrackTintColor="#FF0000"
              maximumTrackTintColor="#000000"
            />
            <Text>Verde</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              value={green}
              onValueChange={(value) => {
                setGreen(value);
                handleColorChange(red, value, blue);
              }}
              minimumTrackTintColor="#00FF00"
              maximumTrackTintColor="#000000"
            />
            <Text>Azul</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={255}
              value={blue}
              onValueChange={(value) => {
                setBlue(value);
                handleColorChange(red, green, value);
              }}
              minimumTrackTintColor="#0000FF"
              maximumTrackTintColor="#000000"
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
    backgroundColor: "#faf4ff",
  },
  scrollViewContent: {
    paddingBottom: 20,
    flexGrow: 1,
    backgroundColor: "#faf4ff",
    marginBottom: "20%",
  },
  postText: {
    fontWeight: "bold",
    fontSize: 16,
    left: 20,
    marginBottom: 5,
    color: "#b695c0",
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
    marginBottom: "-20%",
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
    marginBottom: 80,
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
    backgroundColor: "#E5D7F0", // Color de fondo para las opciones
    borderRadius: 10, // Bordes redondeados
    borderColor: "#8662b9",
    borderWidth: 1,
    overflow: "hidden", // Esconde cualquier elemento hijo que se salga de los bordes
    margin: "2%", // Margen alrededor de la sección de opciones
    marginLeft: "7%",
    marginRight: "7%",
    marginBottom: "5%",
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
    width: "85%", // Ajusta este valor para controlar la longitud de la línea
    alignSelf: "flex-end",
    marginTop: -1, // Ajusta este valor si es necesario para alinear visualmente
  },
  optionButtonDelete: {
    flexDirection: "row", // Alinea icono y texto en la misma línea
    alignItems: "center", // Centra los elementos verticalmente
    paddingVertical: 15, // Espacio vertical dentro del botón
    paddingHorizontal: 20, // Espacio horizontal dentro del botón
    backgroundColor: "transparent", // Fondo transparente para permitir ver el color del container
  },
  optionText: {
    flex: 1, // Ocupa el espacio disponible
    fontSize: 16, // Tamaño de fuente para el texto
    marginLeft: "5%", // Espacio entre el icono y el texto
    color: "#8662b9",
    fontWeight: "bold",
  },
  icon: {
    color: "#8662b9", // Color del icono
  },
  header: {
    height: 220, // Altura de la cabecera
    width: "100%", // Ocupa todo el ancho de la pantalla
    justifyContent: "center", // Centra el contenido verticalmente
    alignItems: "center", // Centra el contenido horizontalmente
    marginBottom: "-24%",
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
    backgroundColor: "#fff", // Fondo blanco para el contenedor de información
    borderRadius: 10, // Bordes redondeados
    paddingHorizontal: 19,
    paddingVertical: '4%',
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
    marginTop: '1%',
    alignSelf: "center",
  },
  editStudiesText: {
    fontSize: 16,
    color: "#8c4ed6",
    marginLeft: 5,
  },
  colorPickerContainer: {
    margin: 20,
    alignItems: "center",
  },
  colorPickerLabel: {
    fontSize: 16,
    color: "#000",
    marginBottom: 10,
  },
  slider: {
    width: "80%",
    height: 40,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },
  closeButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#8662b9",
    borderRadius: 5,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
  },
});
