import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  View,
} from "react-native";
import { doc, updateDoc } from "firebase/firestore";
import { router } from "expo-router";
import { useAuth } from "../../../context/auth-ctx";
import { Ionicons } from "@expo/vector-icons";
import { FIRESTORE_DB } from "../../../firebase/config";

export default function RecommendatorForm() {
  const { user, setUser } = useAuth();
  const [selectedGenre, setSelectedGenre] = useState([
    { id: "hombre", title: "Hombre", selected: false },
    { id: "mujer", title: "Mujer", selected: false },
    { id: "otro", title: "Otro", selected: false },
  ]);
  const [age, setAge] = useState("");
  const [studiesPreference, setStudiesPreference] = useState([
    { id: "grado", title: "Del mismo grado", selected: false },
    { id: "facultad", title: "De la misma facultad", selected: false },
    { id: "universidad", title: "De la misma universidad", selected: false },
    { id: "todos", title: "Cualquier persona", selected: false },
  ]);
  const [genrePreference, setGenrePreference] = useState([
    { id: "hombre", title: "Hombre", selected: false },
    { id: "mujer", title: "Mujer", selected: false },
    { id: "cualquiera", title: "Me da igual", selected: false },
  ]);
  const [minAgePreference, setMinAgePreference] = useState("");
  const [maxAgePreference, setMaxAgePreference] = useState("");
  const [selectedHobbies, setSelectedHobbies] = useState([
    { id: "leer", title: "Leer", selected: false },
    { id: "musica", title: "Música", selected: false },
    { id: "futbol", title: "Fútbol", selected: false },
    { id: "baloncesto", title: "Baloncesto", selected: false },
    { id: "ciclismo", title: "Ciclismo", selected: false },
    { id: "gym", title: "Gym", selected: false },
    { id: "viajar", title: "Viajar", selected: false },
    { id: "cine", title: "Cine", selected: false },
    { id: "cocinar", title: "Cocinar", selected: false },
    { id: "pintar", title: "Pintar", selected: false },
    { id: "fiestas", title: "Fiestas", selected: false },
    { id: "videojuegos", title: "Videojuegos", selected: false },
  ]);

  const genreIcons = {
    hombre: "male",
    mujer: "female",
    cualquiera: "male-female",
    otro: "add-circle",
  };
  const studiesIcons = {
    grado: "school",
    facultad: "library",
    universidad: "business",
    todos: "people",
  };
  const hobbyIcons = {
    leer: "book",
    musica: "musical-notes",
    futbol: "football",
    baloncesto: "basketball",
    ciclismo: "bicycle",
    gym: "barbell",
    viajar: "airplane",
    cine: "film",
    cocinar: "pizza",
    pintar: "brush",
    fiestas: "beer",
    videojuegos: "game-controller",
  };

  const handleSelectGenre = (id) => {
    const newState = selectedGenre.map((genre) => {
      return {
        ...genre,
        selected: genre.id === id ? !genre.selected : false,
      };
    });
    setSelectedGenre(newState);
  };
  const handleSelectGenrePref = (id) => {
    const newState = genrePreference.map((preference) => {
      return {
        ...preference,
        selected: preference.id === id ? !preference.selected : false,
      };
    });
    setGenrePreference(newState);
  };
  const handleSelectStudies = (id) => {
    const newState = studiesPreference.map((preference) => {
      return {
        ...preference,
        selected: preference.id === id ? !preference.selected : false,
      };
    });
    setStudiesPreference(newState);
  };
  const handleSelectHobby = (id) => {
    const newState = selectedHobbies.map((hobby) => {
      return {
        ...hobby,
        selected: hobby.id === id ? !hobby.selected : hobby.selected,
      };
    });
    setSelectedHobbies(newState);
  };
  const handleInputAge = (text) => {
    const regex = /^[0-9\b]+$/;
    if (text === "" || regex.test(text)) {
      setAge(text);
    }
  };
  const handleInputMinAge = (text) => {
    const regex = /^[0-9\b]+$/;
    if (text === "" || regex.test(text)) {
      setMinAgePreference(text);
    }
  };
  const handleInputMaxAge = (text) => {
    const regex = /^[0-9\b]+$/;
    if (text === "" || regex.test(text)) {
      setMaxAgePreference(text);
    }
  };

  const renderGridItem = (
    items,
    isSelectedFunction,
    handlePress,
    iconMapping
  ) => (
    <View style={styles.gridContainer}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.gridItem,
            isSelectedFunction(item) ? styles.gridItemSelected : {},
          ]}
          onPress={() => handlePress(item.id)}
        >
          <Ionicons
            name={iconMapping[item.id]}
            size={30}
            style={[
              styles.gridIcon,
              isSelectedFunction(item) ? styles.gridIconSelected : {},
            ]}
          />
          <Text
            style={[
              styles.gridText,
              isSelectedFunction(item) ? styles.gridTextSelected : {},
            ]}
          >
            {item.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderGridItem3 = (
    items,
    isSelectedFunction,
    handlePress,
    iconMapping
  ) => (
    <View style={styles.gridContainer}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[
            styles.grid3Item,
            isSelectedFunction(item) ? styles.gridItemSelected : {},
          ]}
          onPress={() => handlePress(item.id)}
        >
          <Ionicons
            name={iconMapping[item.id]}
            size={30}
            style={[
              styles.gridIcon,
              isSelectedFunction(item) ? styles.gridIconSelected : {},
            ]}
          />
          <Text
            style={[
              styles.gridText,
              isSelectedFunction(item) ? styles.gridTextSelected : {},
            ]}
          >
            {item.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderGenre = () => {
    return renderGridItem3(
      selectedGenre,
      (item) => item.selected,
      handleSelectGenre,
      genreIcons
    );
  };

  const renderStudies = () => {
    return renderGridItem(
      studiesPreference,
      (item) => item.selected,
      handleSelectStudies,
      studiesIcons
    );
  };

  const renderGenrePreferences = () => {
    return renderGridItem3(
      genrePreference,
      (item) => item.selected,
      handleSelectGenrePref,
      genreIcons
    );
  };

  const renderHobbies = () => {
    return renderGridItem(
      selectedHobbies,
      (item) => item.selected,
      handleSelectHobby,
      hobbyIcons
    );
  };

  const handleSendForm = async () => {
    const countTrues = (lista) => {
      let numTrues = 0;
      for (const item of lista) {
        if (item.selected) {
          numTrues++;
        }
      }
      return numTrues;
    };
    const getTrueValue = (lista) => {
      for (const item of lista) {
        if (item.selected) {
          return item.id;
        }
      }
    };

    const selectedGenreCount = countTrues(selectedGenre);
    const studiesPreferenceCount = countTrues(studiesPreference);
    const genrePreferenceCount = countTrues(genrePreference);
    const selectedHobbiesCount = countTrues(selectedHobbies);

    if (
      selectedGenreCount == 0 ||
      studiesPreferenceCount == 0 ||
      genrePreferenceCount == 0 ||
      selectedHobbiesCount == 0 ||
      age == "" ||
      minAgePreference == "" ||
      maxAgePreference == ""
    ) {
      alert("No has rellenado todos los campos");
      return;
    }
    if (parseInt(minAgePreference) > parseInt(maxAgePreference)) {
      alert("El rango de edades no es válido");
      return;
    }
    if (selectedHobbiesCount < 3) {
      alert("Selecciona como mínimo 3 hobbies");
      return;
    }

    try {
      const preferences = {
        studies: getTrueValue(studiesPreference),
        genre: getTrueValue(genrePreference),
        minAge: parseInt(minAgePreference),
        maxAge: parseInt(maxAgePreference),
        hobbies: selectedHobbies,
      };
      const newFields = {
        genre: getTrueValue(selectedGenre),
        age: parseInt(age),
        preferences: preferences,
        recommendatorForm: true,
      };
      const docRef = doc(FIRESTORE_DB, "users", user.id);
      await updateDoc(docRef, newFields);
      alert("El formulario se ha enviado correctamente");
      setUser({
        ...user,
        genre: getTrueValue(selectedGenre),
        age: parseInt(age),
        preferences: preferences,
        recommendatorForm: true,
      });
      router.replace("/recommendator");
    } catch (error) {
      alert(error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>1. Completa tu información personal.</Text>
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Género</Text>
          {renderGenre()}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Edad</Text>
          <TextInput
            placeholder="Introduce tu edad"
            value={age}
            onChangeText={handleInputAge}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>2. Qué es lo que estás buscando?</Text>
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Estudios</Text>
          {renderStudies()}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Género</Text>
          {renderGenrePreferences()}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Rango de edad</Text>
          <TextInput
            placeholder="Edad mínima"
            value={minAgePreference}
            onChangeText={handleInputMinAge}
            keyboardType="numeric"
            style={styles.input}
          />
          <TextInput
            placeholder="Edad máxima"
            value={maxAgePreference}
            onChangeText={handleInputMaxAge}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>3. Cuáles son tus hobbies? Selecciona como mínimo 3.</Text>
        </View>
        <View style={styles.inputContainer}>
          {renderHobbies()}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSendForm}>
          <Text style={styles.buttonTitle}>{"ENVIAR"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#faf4ff",
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 100,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: 300,
    alignSelf: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
  },
  gridItem: {
    backgroundColor: "#f5e8ff",
    paddingVertical: 8,
    paddingHorizontal: 4,
    margin: 4,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#8662b9",
    alignItems: "center",
    justifyContent: "center",
    width: "22%",
    height: "22%",
    aspectRatio: 1,
  },
  grid3Item: {
    backgroundColor: "#f5e8ff",
    paddingVertical: 8,
    paddingHorizontal: 4,
    margin: 4,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#8662b9",
    alignItems: "center",
    justifyContent: "center",
    width: "27%",
    height: "27%",
    aspectRatio: 1,
  },
  gridItemSelected: {
    backgroundColor: "#8662b9",
    borderColor: "#ffffff",
  },
  gridIcon: {
    marginBottom: 4,
    color: "#000",
    textAlign: "center",
  },
  gridIconSelected: {
    color: "#fff",
  },
  gridText: {
    textAlign: "center",
    fontSize: 10,
    color: "#000",
  },
  gridTextSelected: {
    color: "#fff",
  },
  sectionTitleContainer: {
    backgroundColor: '#f5e8ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderWidth: 1,
    marginLeft: 15,
    marginRight: 15,
    borderColor: '#8662b9',
    borderRadius: 10,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8662b9',
  },
  inputContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingTop: 15,
    paddingBottom: 5,
    marginHorizontal: 16,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    fontSize: 12,
    color: '#000',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginBottom: 10,
    marginTop: 10,
  },
});
