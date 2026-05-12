import React, { useState, useEffect } from "react";
import { Text, ScrollView, Image, View, TouchableOpacity, Linking, StyleSheet, Dimensions } from "react-native";
import { doc, getDoc, collection } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { ExternalLink } from "./ExternalLink";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import NotAvailable from "./NotAvailable";
import Icon from 'react-native-vector-icons/FontAwesome'; 


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f8',  // Un color de fondo claro
  },
  image: {
    width: Dimensions.get('window').width, // Ajusta la imagen al ancho de la pantalla
    height: 250,  // Altura fija para la imagen
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginTop: 20,
  },
  subHeader: {
    color: '#363636',
    fontSize: 17,
    fontWeight: 'bold',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
    borderColor: '#8662B9',
    borderWidth: 0.7,
    overflow: 'hidden',
    alignSelf: 'center', 
    marginTop: 20,
    marginBottom: 20,
  },
  description: {
    fontSize: 15,
    color: '#333',
    padding: 6,
    lineHeight: 20,
    textAlign: "justify",
    marginHorizontal: "5%",
    marginVertical: "5%"
  },
  duration: {
    fontSize: 16,
    marginHorizontal: "5%",
    color: '#666',
    padding: 6,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#B093DB',
  },
  button: {
    backgroundColor: '#B093DB',  // Color de fondo violeta claro
    paddingVertical: 12,
    paddingHorizontal: "5%", 
    borderRadius: 20,
    flexDirection: 'row',  // Alinea horizontalmente los iconos y el texto
    alignItems: 'center',  // Centra verticalmente el contenido dentro del botón
    marginVertical: "1.5%",
    alignSelf: 'center',  // Centrar botón en la pantalla
    width: 250,  // Ancho fijo para controlar mejor el tamaño
    shadowColor: '#000',  // Sombra para el botón
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonText1: {
    paddingHorizontal: "20%", 
    fontSize: 16,
    color: '#fff',  // Texto blanco
    
  },
  buttonText2: {
    paddingHorizontal: "26%", 
    fontSize: 16,
    color: '#fff',  // Texto blanco
  },
  icon: {
    fontSize: 20,
    color: '#fff',  // Icono blanco
  },
  imageContainer: {
    width: Dimensions.get('window').width, // Ajusta la imagen al ancho de la pantalla
    height: 200,  // Altura fija para la imagen
    position: 'relative', // Esto permitirá el posicionamiento absoluto del título dentro
  },
  image: {
    width: '100%', // Ajusta la imagen al ancho del contenedor
    height: '100%', // Ajusta la altura al contenedor
  },
  titleOverImage: {
    position: 'absolute', // Posicionamiento absoluto respecto al contenedor
    bottom: 0, // Coloca el título en la parte superior del contenedor
    width: '100%', // Ancho del título igual al del contenedor
    textAlign: 'center', // Centrar el texto horizontalmente
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff', // Texto blanco para contrastar con fondos típicos de imágenes
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fondo semitransparente para mejorar la legibilidad
    padding: 10, // Padding para no pegar el texto a los bordes
  }
});

export default function DegreesProfile({ id }) {
  const [degreeData, setDegreeData] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    const fetchDegree = async () => {
      try {
        if (id) {
          const colRef = collection(FIRESTORE_DB, "degree");
          const docRef = doc(colRef, id);
          const docSnapshot = await getDoc(docRef);
          if (docSnapshot.exists) {
            setDegreeData(docSnapshot.data());
          } else {
            alert("El documento de grado no existe");
          }
        }
      } catch (error) {
        alert(error);
      }
    };
    fetchDegree();
  }, [id]);

  useEffect(() => {
    const loadImage = async () => {
      const storage = getStorage();
      const storageRef = ref(storage, `degrees_profile/${id}.jpg`);
      const url = await getDownloadURL(storageRef);
      setImageUrl(url);
    };

    if (degreeData && degreeData.available) {
      loadImage();
    }
  }, [degreeData]);

  if (!degreeData) {
    return <Text>Loading...</Text>;
  }

  return (
    <View style={styles.container}>
      {degreeData.available ? (
        <ScrollView>
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUrl }} style={styles.image} />
            <Text style={styles.titleOverImage}>{degreeData.name}</Text>
          </View>
          <Text style={styles.description}>{degreeData.description}</Text>
          <Text style={styles.duration}>
            <Text style={styles.boldText}>Duración mínima:</Text> {degreeData.duration} cursos
          </Text>
          <Text style={styles.subHeader}>Información sobre el grado</Text>
          <TouchableOpacity style={styles.button} onPress={() => Linking.openURL(degreeData.subjects)}>
            <Icon name="book" style={styles.icon} />
            <Text style={styles.buttonText1}>Asignaturas</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => Linking.openURL(degreeData.timetables)}>
            <Icon name="clock-o" style={styles.icon} />
            <Text style={styles.buttonText2}>Horarios</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <NotAvailable />
      )}
    </View>
  );
}