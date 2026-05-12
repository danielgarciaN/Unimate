import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { collection, doc, getDoc } from "firebase/firestore";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { FIRESTORE_DB } from "../firebase/config";
import NotAvailable from "./NotAvailable.jsx";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Rating from "./rating.jsx";

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  upperContainer: {
    marginTop: "30%",
    backgroundColor: "#B093DB",
    paddingTop: windowHeight * 0.26, // Usa un porcentaje de la altura de la pantalla
    paddingHorizontal: windowWidth * 0.05, // Ajusta según el ancho de la pantalla
    alignItems: "center",
    overflow: "hidden",
    borderRadius: windowWidth, // Haz que el radio sea igual al ancho de la pantalla
    width: Platform.OS === 'ios' ? windowWidth * 1.7 : windowWidth * 1.7, // Diferente para iOS y Android
    height: Platform.OS === 'ios' ? windowHeight * 0.8 : windowHeight * 0.9, // Diferente para iOS y Android
    top: -(windowHeight * 0.4), // Ajusta según la altura de la pantalla
    alignSelf: "center", // Centra horizontalmente
  },
  image: {
    margin: 20,
    width: 140,
    height: 140,
    borderRadius: 75, // Circular image
  },
  universityName: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  location: {
    fontSize: 16,
    color: "#4A306D",
    marginBottom: 15,
  },
  description: {
    fontSize: 14,
    color: "black",
    textAlign: "justify",
    marginLeft: "24%",
    marginRight: "25%",
    marginBottom: "3%",
  },
  saberMasLink: {
    marginBottom: 20,
    fontWeight: "bold",
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 15,
    textAlign: "center",
    borderRadius: 10,
    elevation: 2, 
    shadowColor: "#000", 
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    overflow: "hidden",
  },
  facultyList: {
    marginTop: Platform.OS === 'ios' ? "-80%" : "-75%", // Diferente para iOS y Android
    paddingBottom: 60,
    marginBottom: 60,
  },
  facultyLink: {
    backgroundColor: "#E5D7F0",
    borderWidth: 1.4,
    borderColor: "#B093DB",
    fontSize: 15,
    marginVertical: 10,
    marginHorizontal: 50,
    paddingVertical: 15,
    paddingHorizontal: "5%",
    textAlign: "center",
  },
  separator: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 10,
  },
});

export default function UniversityProfile({ id: universityId }) {
  const [documentData, setDocumentData] = useState(null);
  const [campusData, setCampusData] = useState(null);
  const [facultiesData, setFacultiesData] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const colRef = collection(FIRESTORE_DB, "university");
        const docRef = doc(colRef, universityId);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists) {
          setDocumentData(docSnapshot.data());
          const storage = getStorage();
          const storageRef = ref(
            storage,
            `university_profile/${universityId}.jpg`
          );
          const url = await getDownloadURL(storageRef);
          setImageUrl(url);
        } else {
          alert("El documento no existe");
        }
      } catch (error) {
        alert(error);
      }
    };

    if (universityId) {
      fetchUniversities();
    }
  }, [universityId]);

  useEffect(() => {
    const fetchCampus = async (campusIds) => {
      const campus = [];
      for (const campusId of campusIds) {
        try {
          const colRef = collection(FIRESTORE_DB, "campus");
          const docRef = doc(colRef, campusId);
          const docSnapshot = await getDoc(docRef);
          if (docSnapshot.exists) {
            campus.push(docSnapshot.data());
          }
        } catch (error) {
          alert(error);
        }
      }
      setCampusData(campus);
    };

    const fetchFaculties = async (facultyIds) => {
      const faculties = [];
      for (const facultyId of facultyIds) {
        try {
          const colRef = collection(FIRESTORE_DB, "faculties");
          const docRef = doc(colRef, facultyId);
          const docSnapshot = await getDoc(docRef);
          if (docSnapshot.exists) {
            faculties.push({ id: docSnapshot.id, ...docSnapshot.data() });
          }
        } catch (error) {
          alert(error);
        }
      }
      setFacultiesData(faculties);
    };

    if (documentData && documentData.available) {
      fetchCampus(documentData.campus);
      fetchFaculties(documentData.faculties);
    }
  }, [documentData]);

  return (
    <ScrollView style={styles.container}>
      {documentData && documentData.available && (
        <>
          {campusData && facultiesData && imageUrl && (
            <>
              <View style={styles.upperContainer}>
                <Image source={{ uri: imageUrl }} style={styles.image} />
                <Text style={styles.universityName}>{documentData.name}</Text>
                <View style={{ flexDirection: "row" }}>
                  <Ionicons name="location-outline" size={20} color="#4A306D" />
                  <Text style={styles.location}>
                    {documentData.country}, {documentData.province}
                  </Text>
                </View>

                <Text style={styles.description}>
                  {documentData.description}
                </Text>
                <Link
                  href={{
                    pathname: "/home/university-know-more",
                    params: { universityId },
                  }}
                  style={styles.saberMasLink}
                >
                  Saber Más
                </Link>
                <Rating universityId={universityId} key="rating" />
              </View>
              <View style={styles.facultyList}>
                {facultiesData.map((item) => (
                  <Link
                    style={styles.facultyLink}
                    href={{
                      pathname: "/home/faculty-profile",
                      params: { facultyId: item.id },
                    }}
                    key={item.id}
                  >
                    {item.name}
                  </Link>
                ))}
              </View>
            </>
          )}
        </>
      )}
      {!documentData?.available && <NotAvailable />}
    </ScrollView>
  );
}
