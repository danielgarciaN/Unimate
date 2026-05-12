import React, { useState, useEffect } from "react";
import {
  TextInput,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from "react-native";
import { obtenerNombresDeUniversidades } from "../firebase/functionsBD.js";
import { ref, getDownloadURL } from "firebase/storage";
import { Ionicons } from "@expo/vector-icons";
import { FIREBASE_STORAGE } from "../firebase/config.js";

const SearchBar = ({ onPress }) => {
  const [searchInput, setSearchInput] = useState("");
  const [universities, setUniversities] = useState([]);
  const [universityPictures, setUniversityPictures] = useState({});
  const [filteredUniversities, setFilteredUniversities] = useState([]);

  useEffect(() => {
    obtenerNombresDeUniversidades().then((result) => {
      setUniversities(result);
      setFilteredUniversities(result);
    });
  }, []);

  useEffect(() => {
    const getImages = async () => {
      if (universities.length > 0) {
        const pictures = {};
        for (const uni of universities) {
          const storageRef = ref(
            FIREBASE_STORAGE,
            `university_profile/${uni.id}.jpg`
          );
          try {
            const url = await getDownloadURL(storageRef);
            pictures[uni.id] = url;
          } catch (error) {
            console.error("Error al cargar imagen:", error);
          }
        }
        setUniversityPictures(pictures);
      }
    };

    getImages();
  }, [universities]);

  const handleChange = (value) => {
    setSearchInput(value);

    if (value === "") {
      setFilteredUniversities(universities);
    } else {
      const lowerCaseValue = value.toLowerCase();
      const filtered = universities.filter((university) =>
        university.name.toLowerCase().includes(lowerCaseValue)
      );
      setFilteredUniversities(filtered);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <Ionicons name="search" size={20} color="#b4a2cd" />
        <TextInput
          placeholder="Buscar..."
          placeholderTextColor="#C4C4C4"
          style={styles.searchInput}
          onChangeText={handleChange}
        />
      </View>
      <ScrollView>
        {filteredUniversities.map((university, index) => (
          <View key={university.id} style={styles.universityContainer}>
            <TouchableOpacity
              onPress={() => onPress(university.id)}
              style={styles.universityItem}
            >
              <Image
                source={{ uri: universityPictures[university.id] }}
                style={styles.universityImage}
              />
              <Text style={styles.universityName}>{university.name}</Text>
            </TouchableOpacity>
            {index < filteredUniversities.length - 1 && (
              <View style={styles.separator} />
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 25,
    marginTop: 10,
    height: 620,
    padding: 23,
    borderRadius: 20,
    backgroundColor: "white", // Contenedor principal de color blanco
  },
  searchSection: {
    backgroundColor: "#F2F2F2",
    borderRadius: 30,
    padding: 10,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 15,
    color: "#000",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    height: 20,
  },
  universityContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    paddingBottom: 10,
  },
  universityItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8, // Reduce este número para disminuir la altura del texto
  },
  universityImage: {
    width: 50,
    height: 50,
    borderRadius: 30,
    marginRight: 10,
    marginTop: 5,
    marginLeft: 5,
    padding: 20,
  },
  universityName: {
    fontSize: 13,
    marginTop: 10,
    color: "#333",
  },
  separator: {
    backgroundColor: "#E0E0E0",
  },
});

export default SearchBar;
