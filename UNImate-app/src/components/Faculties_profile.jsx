import React, { useState, useEffect } from "react";
import { Text, View, ScrollView, Image, StyleSheet, Dimensions, Platform } from "react-native";
import { doc, getDoc, collection } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { Link } from "expo-router";
import NotAvailable from "./NotAvailable";
import Rating from "./rating.jsx";

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    marginBottom: "12%",
    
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
    //elevation: 5, // En andorid se ve mal 
    alignSelf: 'center', 
    marginTop: 20,
    marginBottom: 20,
  },
  upperContainer: {
    backgroundColor: "#B093DB",
    paddingTop: windowHeight * 0.4,
    paddingHorizontal: 25,
    alignItems: "center",
    overflow: "hidden",
    borderRadius: windowWidth,
    top: -(windowHeight * 0.4),
    width: Platform.OS === 'ios' ? windowWidth * 1.5 : windowWidth * 1.5, // Diferente para iOS y Android
    height: Platform.OS === 'ios' ? windowHeight * 0.75 : windowHeight * 0.83, // Diferente para iOS y Android
    alignSelf: "center",
    marginBottom: "13%",
  },
  bottomContainer: {
    paddingVertical: "5%",
    marginHorizontal: "9%",
    paddingHorizontal: "2%",
    backgroundColor: "#ECECEC",
    borderRadius: 20,
  },
  image: {
    margin: 20,
    width: 140,
    height: 140,
    borderRadius: 75,
  },
  facultyName: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  infoText: {
    fontSize: 16,
    marginBottom: 8,
  },
  description: {
    
    fontSize: 14,
    color: "black",
    textAlign: "justify",
    marginLeft: "10%",
    marginRight: "10%",
  },
  link: {
    marginTop: 10,
    fontWeight: "bold",
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 15,
    textAlign: "center",
    borderRadius: 20,
  },
  degreeLink: {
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
  degreesContainer: {
    marginTop: "-95%", // Provides space between the upper container and the degree list
    paddingBottom: "15%",
    //paddingHorizontal: 20,
  },
  boldText: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  train: {
    marginTop: "5%",
    fontSize: 14,
    color: "black",
    textAlign: "justify",
    marginLeft: "10%",
    marginRight: "10%",
    
  }
});

export default function FacultiesProfile({ id }) {
  const [facultyData, setFacultyData] = useState(null);
  const [campusData, setCampusData] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [degreesData, setDegreesData] = useState(null);

  useEffect(() => {
    const fetchFaculty = async () => {
      if (id) {
        const colRef = collection(FIRESTORE_DB, "faculties");
        const docRef = doc(colRef, id);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists) {
          setFacultyData(docSnapshot.data());
          fetchCampus(docSnapshot.data().campus);
        } else {
          alert("El documento de facultad no existe");
        }
      }
    };
    fetchFaculty();
  }, [id]);

  useEffect(() => {
    const fetchDegrees = async (degreeIds) => {
      const degrees = [];
      for (const degreeId of degreeIds) {
        try {
          const colRef = collection(FIRESTORE_DB, "degree");
          const docRef = doc(colRef, degreeId);
          const docSnapshot = await getDoc(docRef);
          if (docSnapshot.exists) {
            degrees.push({ id: docSnapshot.id, ...docSnapshot.data() });
          }
        } catch (error) {
          alert(error);
        }
      }
      setDegreesData(degrees);
    };

    if (facultyData?.degrees) {
      fetchDegrees(facultyData.degrees);
    }
  }, [facultyData]);

  useEffect(() => {
    const loadImage = async () => {
      const storage = getStorage();
      const storageRef = ref(storage, `faculties_profile/${id}.jpg`);
      const url = await getDownloadURL(storageRef);
      setImageUrl(url);
    };

    loadImage();
  }, [id]);

  const fetchCampus = async (campusId) => {
    const campusColRef = collection(FIRESTORE_DB, "campus");
    const campusDocRef = doc(campusColRef, campusId);
    const campusDocSnapshot = await getDoc(campusDocRef);
    if (campusDocSnapshot.exists) {
      setCampusData(campusDocSnapshot.data());
    }
  };

  return (
    <ScrollView style={styles.container}>
      {facultyData && (
        <>
          {facultyData.available ? (
            <>
              <View style={styles.upperContainer}>
                <Image source={{ uri: imageUrl }} style={styles.image} />
                <Text style={styles.facultyName}>{facultyData.name}</Text>
                <Text style={styles.infoText}>{facultyData.address}</Text>
                {campusData && (
                  <>
                    <Text style={styles.infoText}>{campusData.name}</Text>
                  </>
                )}
              </View>
              <View style={styles.degreesContainer}>
                <Text style={styles.subHeader}>¿Cómo llegar?</Text>
                {campusData && (
                    <>
                    <View style={styles.bottomContainer}>
                      <Text style={styles.description}>
                        <Text style={styles.boldText}>Bus:  </Text>
                        {campusData.bus.join(", ")}
                      </Text>
                      
                      <Text style={styles.train}>
                        <Text style={styles.boldText}>Tren:  </Text>
                          {campusData.train.join(", ")}
                      </Text>
                      </View>
                    </>
                  )}
                  <Text style={styles.subHeader}>Grados disponibles</Text>
                  {degreesData &&
                    degreesData.map((degree) => (
                      <Link
                        style={styles.degreeLink}
                        href={{
                          pathname: "/home/degree-profile",
                          params: { degreeId: degree.id },
                        }}
                        key={degree.id}
                      >
                        {degree.name}
                      </Link>
                    ))}
              </View>
            </>
          ) : (
            <NotAvailable />
          )}
        </>
      )}
    </ScrollView>
  );
}