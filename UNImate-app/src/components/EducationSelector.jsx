import { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  setDoc,
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../context/auth-ctx";
import { FIRESTORE_DB } from "../firebase/config";
import { getStorage, ref, listAll, getDownloadURL } from "firebase/storage";

const EducationSelector = () => {
  const { user, setUser } = useAuth();
  const [universities, setUniversities] = useState([]);
  const [searchTextUni, setSearchTextUni] = useState(user.university || "");
  const [filteredUniversities, setFilteredUniversities] = useState([]);
  const [showUniversitiesList, setShowUniversitiesList] = useState(false); // Nuevo estado para controlar la visibilidad del desplegable
  const [careers, setCareers] = useState([]);
  const [searchTextCareer, setSearchTextCareer] = useState(user.degree || "");
  const [filteredCareers, setFilteredCareers] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [searchTextFaculty, setSearchTextFaculty] = useState(
    user.faculty || ""
  );
  const [filteredFaculties, setFilteredFaculties] = useState([]);
  const [showFacultiesList, setShowFacultiesList] = useState(false); // Nuevo estado para controlar la visibilidad del desplegable de facultades
  const [showCareersList, setShowCareersList] = useState(false); // Nuevo estado para controlar la visibilidad del desplegable de grados
  const [groupImage, setGroupImage] = useState('');
  useEffect(() => {
    const fetchUniversities = async () => {
      const querySnapshot = await getDocs(
        collection(FIRESTORE_DB, "university")
      );
      const uniList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUniversities(uniList);
    };

    const fetchCareers = async () => {
      const querySnapshot = await getDocs(collection(FIRESTORE_DB, "degree"));
      const careerList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCareers(careerList);
    };

    const fetchFaculties = async () => {
      const querySnapshot = await getDocs(
        collection(FIRESTORE_DB, "faculties")
      );
      const facultyList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setFaculties(facultyList);
    };

    const initializeFields = async () => {
      const userDocRef = doc(FIRESTORE_DB, "users", user.id);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (!userData.university) {
          await updateDoc(userDocRef, { university: null });
          setUser((prevUser) => ({ ...prevUser, university: null }));
        }
        if (!userData.degree) {
          await updateDoc(userDocRef, { degree: null });
          setUser((prevUser) => ({ ...prevUser, degree: null }));
        }
        if (!userData.faculty) {
          await updateDoc(userDocRef, { faculty: null });
          setUser((prevUser) => ({ ...prevUser, faculty: null }));
        } else {
          // Inicializa los campos de búsqueda con los valores del perfil del usuario
          setSearchTextUni(userData.university || "");
          setSearchTextCareer(userData.degree || "");
          setSearchTextFaculty(userData.faculty || "");
        }
      }
    };

    fetchUniversities();
    fetchCareers();
    fetchFaculties();
    initializeFields();
  }, [FIRESTORE_DB, user.id, setUser]);

  const updateUserData = async (field, value) => {
    if (user && user.id) {
      const userRef = doc(FIRESTORE_DB, "users", user.id);
      await updateDoc(userRef, { [field]: value });
      setUser((prevUser) => ({
        ...prevUser,
        [field]: value,
      }));
    }
  };

  const handleSelectionChange = async (universityId, careerId, facultyId) => {
    if (universityId) {
      const university = universities.find((uni) => uni.id === universityId);
      if (university) {
        updateUserData("university", university.name);
        setSearchTextUni(university.name);
        setFilteredUniversities([]);
      }
    }

    if (careerId) {
      const career = careers.find((c) => c.id === careerId);
      if (career) {
        updateUserData("degree", career.name);
        setSearchTextCareer(career.name);
        setFilteredCareers([]);
        manageGroupChat(career.name); // Gestionar la creación o adición al chat grupal
      }
    }

    if (facultyId) {
      const faculty = faculties.find((fac) => fac.id === facultyId);
      if (faculty) {
        updateUserData("faculty", faculty.name);
        setSearchTextFaculty(faculty.name);
        setFilteredFaculties([]);
        manageFacultyGroupChat(faculty.name);
      }
    }
  };


  const manageGroupChat = async (careerName) => {
    try {
      const chatRef = collection(FIRESTORE_DB, "chats");
      const chatQuery = query(chatRef, where("name", "==", careerName));
      const querySnapshot = await getDocs(chatQuery);
  
      // Intenta encontrar el grado en la base de datos para obtener su ID y buscar la imagen asociada
      const degreeQuery = query(collection(FIRESTORE_DB, "degree"), where("name", "==", careerName));
      const degreeSnapshot = await getDocs(degreeQuery);
      let imageUrl = "gs://unimate-a1c4e.appspot.com/degrees_profile/grupoenblanco.jpg"; // Imagen por defecto
  
      if (!degreeSnapshot.empty) {
        const degreeId = degreeSnapshot.docs[0].id;
        const storage = getStorage();
        const degreeImageRef = ref(storage, `degrees_profile/${degreeId}.jpg`);
  
        try {
          imageUrl = await getDownloadURL(degreeImageRef);
          console.log("Found degree image: ", imageUrl);
        } catch (error) {
          console.log("Failed to fetch degree image, using default: ", error);
          const defaultImgRef = ref(storage, 'degrees_profile/grupoenblanco.jpg');
          imageUrl = await getDownloadURL(defaultImgRef);
        }
      }
  
      if (querySnapshot.empty) {
        // Si no existe, crea el chat
        const newChatRef = doc(chatRef); // Firestore asigna automáticamente un ID
        await setDoc(newChatRef, {
          name: careerName,
          users: [user.id], // Añadir al usuario actual
          messages: [],
          created: new Date(),
          isGroup: true,
          groupImage: imageUrl
        });
        console.log("Created new group chat with image: ", imageUrl);
      } else {
        // Si ya existe, verifica si el usuario ya es miembro
        const chatDoc = querySnapshot.docs[0];
        const chatData = chatDoc.data();
        if (!chatData.users.includes(user.id)) {
          await updateDoc(chatDoc.ref, {
            users: [...chatData.users, user.id], // Añadir al usuario actual
            groupImage: imageUrl  // Asegurar que la imagen del grupo esté actualizada
          });
          console.log("Updated existing group chat with new image: ", imageUrl);
        }
      }
    } catch (error) {
      console.error("Error managing group chat:", error);
      alert("Error managing group chat. Please try again.");
    }
  };

  const manageFacultyGroupChat = async (facultyName) => {
    try {
      const chatRef = collection(FIRESTORE_DB, "chats");
      const chatQuery = query(chatRef, where("name", "==", facultyName));
      const querySnapshot = await getDocs(chatQuery);
  
      // Intenta encontrar la facultad en la base de datos para obtener su ID y buscar la imagen asociada
      const facultyQuery = query(collection(FIRESTORE_DB, "faculties"), where("name", "==", facultyName));
      const facultySnapshot = await getDocs(facultyQuery);
      let imageUrl = "gs://unimate-a1c4e.appspot.com/degrees_profile/grupoenblanco.jpg"; // Imagen por defecto
  
      if (!facultySnapshot.empty) {
        const facultyId = facultySnapshot.docs[0].id;
        const storage = getStorage();
        const facultyImageRef = ref(storage, `faculties_profile/${facultyId}.jpg`);
  
        try {
          imageUrl = await getDownloadURL(facultyImageRef);
          console.log("Found faculty image: ", imageUrl);
        } catch (error) {
          console.log("Failed to fetch faculty image, using default: ", error);
          const defaultImgRef = ref(storage, 'degrees_profile/grupoenblanco.jpg');
          imageUrl = await getDownloadURL(defaultImgRef);
        }
      }
  
      if (querySnapshot.empty) {
        // Si no existe, crea el chat
        const newChatRef = doc(chatRef); // Firestore asigna automáticamente un ID
        await setDoc(newChatRef, {
          name: facultyName,
          users: [user.id], // Añadir al usuario actual
          messages: [],
          created: new Date(),
          isGroup: true,
          groupImage: imageUrl
        });
        console.log("Created new faculty group chat with image: ", imageUrl);
      } else {
        // Si ya existe, verifica si el usuario ya es miembro
        const chatDoc = querySnapshot.docs[0];
        const chatData = chatDoc.data();
        if (!chatData.users.includes(user.id)) {
          await updateDoc(chatDoc.ref, {
            users: [...chatData.users, user.id], // Añadir al usuario actual
            groupImage: imageUrl  // Asegurar que la imagen del grupo esté actualizada
          });
          console.log("Updated existing faculty group chat with new image: ", imageUrl);
        }
      }
    } catch (error) {
      console.error("Error managing faculty group chat:", error);
      alert("Error managing faculty group chat. Please try again.");
    }
  };
  

  

  const handleSearchUniversities = (text) => {
    setSearchTextUni(text);
    setShowUniversitiesList(true);
    const filtered = universities.filter((uni) =>
      uni.name.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredUniversities(filtered);
  };

  const handleSearchCareers = (text) => {
    setSearchTextCareer(text);
    setShowCareersList(true);
    const filtered = careers.filter((career) =>
      career.name.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredCareers(filtered);
  };

  const handleSearchFaculties = (text) => {
    setSearchTextFaculty(text);
    setShowFacultiesList(true);
    const filtered = faculties.filter((fac) =>
      fac.name.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredFaculties(filtered);
  };

  const isDoneEnabled = user.university && user.degree && user.faculty;

  return (
    <View style={styles.container}>
      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle}>Universidad</Text>
      </View>
      <TextInput
        style={styles.textIn}
        value={searchTextUni}
        onChangeText={handleSearchUniversities}
        placeholder="Escribe para buscar..."
      />
      {showUniversitiesList && (
        <FlatList
          data={filteredUniversities}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelectionChange(item.id, null, null)}
            >
              <Text style={styles.itemText}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle}>Facultad</Text>
      </View>
      <TextInput
        style={styles.textIn}
        value={searchTextFaculty}
        onChangeText={handleSearchFaculties}
        placeholder="Escribe para buscar..."
      />
      {showFacultiesList && (
        <FlatList
          data={filteredFaculties}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelectionChange(null, null, item.id)}
            >
              <Text style={styles.itemText}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle}>Grado</Text>
      </View>
      <TextInput
        style={styles.textIn}
        value={searchTextCareer}
        onChangeText={handleSearchCareers}
        placeholder="Escribe para buscar..."
      />
      {showCareersList && (
        <FlatList
          data={filteredCareers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelectionChange(null, item.id, null)}
            >
              <Text style={styles.itemText}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={[
          styles.button,
          isDoneEnabled ? styles.buttonEnabled : styles.buttonDisabled,
        ]}
        disabled={!isDoneEnabled}
        onPress={() =>
          alert("¡Hecho!", "Has completado la selección de tus estudios.")
        }
      >
        <Text style={styles.buttonText}>Hecho</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#faf4ff", 
  },
  itemText: {
    padding: 10,
    fontSize: 15,
  },
  button: {
    marginTop: 20,
    marginBottom: 20,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  buttonEnabled: {
    backgroundColor: "#b4a2cd",
  },
  buttonDisabled: {
    backgroundColor: "#aaa",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionTitleContainer: {
    backgroundColor: "#f5e8ff", 
    paddingVertical: 8, 
    paddingHorizontal: 16, 
    marginVertical: 4, 
    borderWidth: 1, 
    borderColor: "#8662b9", 
    borderRadius: 10, 
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 45,
  },
  sectionTitle: {
    fontSize: 16, 
    fontWeight: "bold", 
    color: "#8662b9", 
  },
  textIn: {
    backgroundColor: "#fff", 
    borderColor: "#ddd", 
    borderRadius: 10, 
    padding: 15, 
    fontSize: 12, 
    color: "#000", 
    elevation: 10, 
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 2, 
    marginBottom: 0, 
    marginTop: 10,
  },
});

export default EducationSelector;
