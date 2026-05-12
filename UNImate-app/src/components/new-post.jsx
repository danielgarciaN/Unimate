import React from 'react';
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  collection,
  addDoc,
  setDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/auth-ctx';
import { Ionicons } from '@expo/vector-icons';
import { FIRESTORE_DB } from '../firebase/config';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';

export function NewPost() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [isLocationEnabled, setIsLocationEnabled] = useState(false);
  const [day, setDay] = useState('');
  const [isDayEnabled, setIsDayEnabled] = useState(false);
  const [hour, setHour] = useState('');
  const [isHourEnabled, setIsHourEnabled] = useState(false);
  const [publicObjective, setPublicObjective] = useState([
    { id: 'todos', title: 'Todos', selected: false },
    { id: 'facultad', title: 'Facultad', selected: false },
    { id: 'grado', title: 'Grado', selected: false },
  ]);

  const categories = [
    { id: 'fiestas', title: 'Fiestas', seleted: false },
    { id: 'consejos', title: 'Consejos', seleted: false },
    { id: 'talleres', title: 'Talleres', seleted: false },
    { id: 'preguntas', title: 'Preguntas', seleted: false },
    { id: 'anuncios', title: 'Anuncios', seleted: false },
    { id: 'conferencias', title: 'Conferencias', seleted: false },
    { id: 'noticias', title: 'Noticias', seleted: false },
    { id: 'actividades', title: 'Actividades', seleted: false },
  ];

  const objectiveIcons = {
    todos: 'people',
    facultad: 'business',
    grado: 'school', // Asegúrate de que este nombre sea correcto para el ícono deseado
  };

  const categoryIcons = {
    fiestas: 'balloon',
    consejos: 'bulb',
    talleres: 'construct',
    preguntas: 'help-circle',
    anuncios: 'megaphone',
    conferencias: 'easel',
    noticias: 'newspaper',
    actividades: 'game-controller',
  };

  const [categoriesState, setCategoriesState] = useState(categories);

  const { user } = useAuth();
  const navigation = useNavigation();

  const handleSelectCategory = (id) => {
    const newCategories = categoriesState.map((category) => {
      return {
        ...category,
        selected: category.id === id ? !category.selected : false, // Solo el ítem seleccionado se pondrá en true, los demás en false.
      };
    });
    setCategoriesState(newCategories);

    // Actualiza el estado de la categoría seleccionada para uso en otras partes del componente, si es necesario
    const currentSelected = newCategories.find((category) => category.selected);
    setSelectedCategory(currentSelected ? currentSelected.id : null);
  };

  const handleSelectObjective = (id) => {
    const newObjective = publicObjective.map((objective) => {
      return {
        ...objective,
        selected: objective.id === id ? !objective.selected : false, // Solo el ítem seleccionado se pondrá en true, los demás en false.
      };
    });
    setPublicObjective(newObjective);
  };

  const handlePost = async () => {
    if (!selectedCategory) {
      alert('Por favor, Selecciona una categoría');
      return;
    }

    try {
      const docRef = await addDoc(collection(FIRESTORE_DB, "posts"), {
        title: title,
        text: description,
        category: selectedCategory,
        highlighted: false,
        totalReactions: 0,
        userId: user.id,
        reactions: {},
        location: isLocationEnabled ? location : null,
        day: isDayEnabled ? day : null,
        hour: isHourEnabled ? hour : null,
        created_at: `${new Date().toLocaleDateString(
          "en-GB"
        )} ${new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })}`,
      });

      await setDoc(
        doc(FIRESTORE_DB, "posts", docRef.id),
        {
          id: docRef.id,
        },
        { merge: true }
      );

      setTitle("");
      setDescription("");

      // Navigate to the feed
      router.replace("/foro");
    } catch (error) {
      alert(error);
    }
  };

  // Utility function to render categories and objectives as grid items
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

  const renderGridObjItem = (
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
            styles.gridItemObjective,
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

  const renderCategoryGrid = () => {
    return renderGridItem(
      categoriesState,
      (item) => item.id === selectedCategory,
      handleSelectCategory,
      categoryIcons
    );
  };

  const renderObjectiveGrid = () => {
    return renderGridObjItem(
      publicObjective,
      (item) => item.selected,
      handleSelectObjective,
      objectiveIcons
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.goBackArrowAuthFlux}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={30} color="black" />
          </TouchableOpacity>

          <Text style={styles.header}>Añadir publicación</Text>

          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Título</Text>
          </View>

          <TextInput
            style={styles.textIn}
            placeholder="Escribe el título de tu publicación"
            value={title}
            onChangeText={(text) => setTitle(text)}
          />

          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Categorias</Text>
          </View>

          {renderCategoryGrid()}

          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Público Objetivo</Text>
          </View>

          {renderObjectiveGrid()}

          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Descripción</Text>
          </View>

          <TextInput
            style={styles.textInDes}
            placeholder="Decribe en 165 caràcteres el tema de tu publicación"
            value={description}
            onChangeText={(text) => setDescription(text)}
          />

          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Ubicación (Opcional)</Text>
              <Switch
                value={isLocationEnabled}
                onValueChange={setIsLocationEnabled}
              />
            </View>
            {isLocationEnabled && (
              <TextInput
                style={styles.textIn}
                placeholder="Escribe tu ubicación"
                value={location}
                onChangeText={(text) => setLocation(text)}
              />
            )}
          </View>

          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Día (Opcional)</Text>
              <Switch value={isDayEnabled} onValueChange={setIsDayEnabled} />
            </View>
            {isDayEnabled && (
              <TextInput
                style={styles.textIn}
                placeholder="Escribe el día de la publicación"
                value={day}
                onChangeText={(text) => setDay(text)}
              />
            )}
          </View>

          <View>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Hora (Opcional)</Text>
              <Switch
                value={isHourEnabled}
                onValueChange={setIsHourEnabled}
              />
            </View>
            {isHourEnabled && (
              <TextInput
                style={styles.textIn}
                placeholder="Escribe la hora de la publicación"
                value={hour}
                onChangeText={(text) => setHour(text)}
              />
            )}
          </View>

          <TouchableOpacity style={styles.button} onPress={handlePost}>
            <Text style={styles.buttonTitle}>PUBLICAR</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#faf4ff',
    marginBottom: '-15%',
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: '10%',
    marginTop: '10%',
    backgroundColor: '#faf4ff',
  },
  button: {
    backgroundColor: '#b4a2cd',
    marginTop: 20,
    marginBottom: 100,
    height: 48,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    width: 300,
    alignSelf: 'center',
  },
  buttonTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: '2%',
    marginTop: '5%',
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
    backgroundColor: "#faf4ff",
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  switch: {
    alignSelf: 'flex-start',
    marginTop: -10,
    marginBottom: 16,
  },
  publishButton: {
    backgroundColor: '#7b56b5', // Color del botón Publicar
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  publishButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitleContainer: {
    backgroundColor: '#f5e8ff', // Un color de fondo ligeramente diferente para los títulos de las secciones
    paddingVertical: 8, // Espaciado vertical para que el texto no esté demasiado pegado al borde
    paddingHorizontal: 16, // Espaciado horizontal según tu diseño
    marginVertical: 4, // Un poco de margen vertical entre los elementos de la lista
    borderWidth: 1, // Ancho del borde
    borderColor: '#8662b9', // Color del borde sutil
    borderRadius: 10, // Bordes redondeados
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 45,
  },
  sectionTitle: {
    fontSize: 16, // Tamaño de la fuente para los títulos
    fontWeight: 'bold', // Negrita para los títulos
    color: '#8662b9', // Color del texto, usualmente negro para buena legibilidad
  },
  textIn: {
    backgroundColor: '#fff', // Fondo blanco
    //borderWidth: 1, // Borde fino
    borderColor: '#ddd', // Color del borde ligeramente gris
    borderRadius: 10, // Bordes redondeados
    padding: 15, // Espaciado interno para el texto
    fontSize: 12, // Tamaño de fuente
    color: '#000', // Color de fuente
    elevation: 10, // Sombreado sutil para Android
    shadowColor: '#000', // Color de la sombra para iOS
    shadowOffset: { width: 0, height: 2 }, // Desplazamiento de la sombra para iOS
    shadowOpacity: 0.1, // Opacidad de la sombra para iOS
    shadowRadius: 2, // Radio de la sombra para iOS
    marginBottom: 0, // Espaciado debajo de cada entrada de texto
    marginTop: 10,
  },

  textInDes: {
    backgroundColor: '#fff', // Fondo blanco
    //borderWidth: 1, // Borde fino
    borderColor: '#ddd', // Color del borde ligeramente gris
    borderRadius: 10, // Bordes redondeados
    padding: 15, // Espaciado interno para el texto
    fontSize: 12, // Tamaño de fuente
    color: '#000', // Color de fuente
    elevation: 10, // Sombreado sutil para Android
    shadowColor: '#000', // Color de la sombra para iOS
    shadowOffset: { width: 0, height: 2 }, // Desplazamiento de la sombra para iOS
    shadowOpacity: 0.1, // Opacidad de la sombra para iOS
    shadowRadius: 2, // Radio de la sombra para iOS
    marginBottom: 0, // Espaciado debajo de cada entrada de texto
    marginTop: 10,
    height: 100,
  },

  goBackArrowAuthFlux: {
    position: 'absolute',
    top: '1%',
    left: '5%',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  gridItem: {
    backgroundColor: '#f5e8ff',
    paddingVertical: 8,
    paddingHorizontal: 4,
    margin: 4,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#8662b9',
    alignItems: 'center',
    justifyContent: 'center', // Añadido para centrar verticalmente
    width: '22%',
    height: '22%',
    aspectRatio: 1,
  },
  gridItemObjective: {
    backgroundColor: '#f5e8ff',
    paddingVertical: 8,
    paddingHorizontal: 4,
    margin: 4,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: '#8662b9',
    alignItems: 'center',
    justifyContent: 'center', // Añadido para centrar verticalmente
    width: '31%',
    height: '31%',
    aspectRatio: 1,
  },
  gridItemSelected: {
    backgroundColor: '#8662b9',
    borderColor: '#ffffff',
  },
  gridIcon: {
    marginBottom: 4,
    color: '#000',
  },
  gridIconSelected: {
    color: '#fff',
  },
  gridText: {
    textAlign: 'center',
    fontSize: 10,
    color: '#000',
  },
  gridTextSelected: {
    color: '#fff',
  },
});
