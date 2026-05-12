import React, { useEffect, useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import { Image } from 'react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { FIRESTORE_DB } from "../firebase/config";
import { ref, getDownloadURL } from "firebase/storage";
import { FIREBASE_STORAGE } from "../firebase/config.js";

export default function MapScreen({ onPress }) {
  const [universities, setUniversities] = useState([]);
  const [universityPictures, setUniversityPictures] = useState({});

  useEffect(() => {
    const fetchUniversities = async () => {
      const universitiesCollection = collection(FIRESTORE_DB, 'university');
      const universitySnapshot = await getDocs(universitiesCollection);
      const universityList = universitySnapshot.docs.map(doc => ({...doc.data(), id: doc.id}));
      setUniversities(universityList);
    };

    fetchUniversities();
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

  useEffect(() => {    
    Object.values(universityPictures).forEach(uri => {
      Image.prefetch(uri);
    });
  }, [universityPictures]);

  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: 41.3851,
        longitude: 2.1734,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }}
    >
      {universities.map((university, index) => (
        <Marker
          key={index}
          coordinate={{ 
            latitude: university.latitude,
            longitude: university.longitude
          }}
          title={university.name}
          onPress={() => onPress(university.id)}
        >
          <Image
            source={{ uri: universityPictures[university.id] }}
            style={{ width: 50, height: 50, borderRadius: 25,}} // Ajusta el tamaño de la imagen según tus necesidades
          />
        </Marker>
      ))}
    </MapView>
  );
}
