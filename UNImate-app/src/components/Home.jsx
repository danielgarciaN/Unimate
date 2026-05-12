import React, { useState, useEffect } from "react";
import { Text, View, Image, StyleSheet, TouchableOpacity } from "react-native";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { FIRESTORE_DB } from "../firebase/config";
import { Link, router } from "expo-router";
import { useAuth } from "../context/auth-ctx";
import FeedComponent from "./feed";
import { ProfileImage } from "./ProfileImage";
import { Ionicons } from "@expo/vector-icons";

const moreUniversitiesImage = require("../../assets/images/more-universities.png");

export default function Home() {
  const { user } = useAuth();
  const mainUniversities = [
    "Zyc8JjY0irGa8PBhv7Xx",
    "gtrZNlXLea0f6abo6XfY",
    "swW6BtSXSnmsVyY8c3W1",
  ];
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [universityImages, setUniversityImages] = useState({});
  const [hasPendingRequests, setHasPendingRequests] = useState(false);

  const fetchMainUniversities = async () => {
    try {
      const colRef = collection(FIRESTORE_DB, "university");
      const unis = [];
      const pictures = {};

      for (const uniId of mainUniversities) {
        const docRef = doc(FIRESTORE_DB, "university", uniId);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists()) {
          unis.push({ id: docSnapshot.id, ...docSnapshot.data() });
          const storageRef = ref(
            getStorage(),
            `university_profile/${uniId}.jpg`
          );
          pictures[docSnapshot.id] = await getDownloadURL(storageRef);
        } else {
          console.error("El documento no existe");
        }
      }

      setUniversities(unis);
      setUniversityImages(pictures);
    } catch (error) {
      console.error("Error al cargar las universidades:", error);
    }
  };

  useEffect(() => {
    fetchMainUniversities();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(FIRESTORE_DB, "friend_requests"),
      where("to", "==", user.id),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      if (!querySnapshot.empty) {
        setHasPendingRequests(true);
      } else {
        setHasPendingRequests(false);
      }
    });

    // Clean up the listener on unmount
    return () => unsubscribe();
  }, [user]);

  const notisFriend = () => {
    router.push("/friends/friends-requests");
  };

  const goPublicalo = () => {
    router.push({
      pathname: "/[center]",
      params: { tab: "new-post" },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.containerTop}>
        <Text style={styles.welcomeText}>
          Bienvenid@,
          <Link
            href={{
              pathname: "/users/profile",
            }}
          >
            <Text style={styles.usernameStyle}> {user.username}</Text>
          </Link>
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={notisFriend}
          disabled={loading}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="notifications-outline" size={24} color="#8c4ed6" />
            {hasPendingRequests && <View style={styles.notificationBadge} />}
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.postPromptContainer}
        onPress={goPublicalo}
        disabled={loading}
      >
        <View style={styles.profileImageContainer}>
          <ProfileImage
            profileImage={user.profilePhotoUrl}
            width={40}
            height={40}
          />
        </View>
        <View style={styles.postTextContainer}>
          <Text style={styles.postPromptTextWhat}>¿En que estás pensando?</Text>
          <View style={styles.goPostTextContainer}>
            <Text style={styles.postPromptText}>Publicalo!</Text>
          </View>
        </View>
      </TouchableOpacity>
      <View style={styles.universityContainer}>
        {universities.map((university, index) => (
          <TouchableOpacity
            key={university.id}
            onPress={() => {
              router.push({
                pathname: "/home/university-profile",
                params: { universityId: university.id },
              });
            }}
          >
            <View style={styles.universityImageContainer}>
              <Image
                source={{ uri: universityImages[university.id] }}
                style={styles.universityImage}
              />
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={() => {
            router.push("/home/university-list");
          }}
        >
          <Image
            source={moreUniversitiesImage}
            style={styles.moreUniversitiesImage}
          />
        </TouchableOpacity>
      </View>
      <Text style={styles.tituloPosts}>Posts recomendados</Text>
      <View style={styles.feedContainer}>
        <FeedComponent userId={user.id} category={null} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#faf4ff", // o el color de fondo que corresponda con tu diseño
    marginTop: "-5%",
    marginBottom: "37%",
  },
  username: {
    foncolor: "#8c4ed6",
  },
  containerTop: {
    flexDirection: "row", // Alinea horizontalmente
    justifyContent: "space-between",
    alignItems: "center", // Centra verticalmente los elementos dentro del contenedor
    padding: 10, // Añade un poco de espacio alrededor
    marginBottom: "-9%",
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 10,
    color: "#000", // O cualquier color que tengas para el texto general
  },
  postPromptContainer: {
    flexDirection: "row", // para alinear horizontalmente
    alignItems: "center", // para centrar verticalmente en el contenedor
    backgroundColor: "#e2d5e7",
    borderRadius: 10,
    margin: 20,
    padding: 10,
    marginBottom: "10%",
  },
  profileImageContainer: {
    alignSelf: "flex-start", // Mover hacia el inicio del contenedor (izquierda)
    // Si necesitas más espacio alrededor, puedes usar margin como se muestra a continuación
    marginHorizontal: 5, // Espacio horizontal
    marginVertical: 5, // Espacio vertical
  },
  postTextContainer: {
    flex: 1, // Toma el espacio restante en el contenedor
  },
  postPromptTextWhat: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#555",
    top: "15%",
    marginLeft: 10,
    // no marginLeft aquí porque queremos que comience justo después de la imagen
  },
  goPostTextContainer: {
    // Este contenedor es para el texto "Go Post" debajo
    width: "100%", // Ocupa todo el ancho
    alignItems: "center", // Centra el contenido horizontalmente
    alignSelf: "center",
    left: "-5%",
    marginTop: "16%", // Espacio entre el texto "What's on your head?" y "Go Post"
  },
  postPromptText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },

  universityContainer: {
    flexDirection: "row", // Esto alineará horizontalmente los elementos del contenedor
    alignItems: "center", // Esto centrará los elementos verticalmente en el contenedor
    justifyContent: "center",
    padding: 25,
    marginBottom: "-8%",
    marginTop: "-12%",
    // Añade aquí cualquier otro estilo que necesites para este contenedor
  },

  universityImageContainer: {
    width: 85,
    height: 85,
    borderRadius: 45, // Asegúrate de que este valor sea la mitad de width/height para un círculo perfecto
    overflow: "hidden", // Esto es crucial en Android para asegurar que el borderRadius se aplique correctamente
    margin: 5,
    backgroundColor: "#fff", // Opcional, dependiendo del diseño que prefieras
  },

  universityImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover", // Asegura que la imagen cubra completamente el área sin distorsionarse
  },

  moreUniversitiesImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    overflow: "hidden", // Importante para Android
  },

  diminutiveText: {
    textAlign: "center", // Esto asegurará que el texto esté centrado debajo de la imagen
    // Añade aquí cualquier otro estilo que necesites para el texto
  },
  feedContainer: {
    marginTop: 10,
    backgroundColor: "#faf4ff",
    marginBottom: "60%",
  },
  usernameStyle: {
    color: "#8c4ed6",
  },
  button: {
    padding: 10,
    margin: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    backgroundColor: "#FFF",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginTop: "10%",
    right: "-25%",
  },
  notificationBadge: {
    position: "absolute",
    top: "-3%",
    right: "0%",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "red",
  },
  tituloPosts: {
    alignSelf: "center",
    fontWeight: "bold",
    marginTop: 20,
    fontSize: 17,
    color: "#b695c0",
  },
});
