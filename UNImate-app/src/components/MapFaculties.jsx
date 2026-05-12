import React, { useEffect, useState } from 'react';
import MapView, { Marker, Callout } from 'react-native-maps';
import { Text } from "react-native";
import { collection, doc, getDoc } from 'firebase/firestore';
import { FIRESTORE_DB } from "../firebase/config";

export default function MapScreen({ universityId, onPress }) {
  const [universityData, setUniversityData] = useState(null);
  const [facultiesData, setFacultiesData] = useState(null);

  useEffect(() => {
    const fetchUniversity = async () => {
      try {
        const colRef = collection(FIRESTORE_DB, "university");
        const docRef = doc(colRef, universityId);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists) {
          setUniversityData(docSnapshot.data());
        } else {
          alert("El documento no existe");
        }
      } catch (error) {
        alert(error);
      }
    };

    if (universityId) {
      fetchUniversity();
    }
  }, [universityId]);

  useEffect(() => {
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

    if (universityData && universityData.available) {
      fetchFaculties(universityData.faculties);
    }
  }, [universityData]);

  return (
    <>
      { universityData && (
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: universityData.latitude,
            longitude: universityData.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          {facultiesData && (
            <>
              {facultiesData.map((faculty, index) => (
                <Marker
                  key={index}
                  coordinate={{ 
                    latitude: faculty.latitude,
                    longitude: faculty.longitude
                  }}
                  pinColor="blue"
                >
                  <Callout onPress={() => onPress(faculty.id)}>
                    <Text>{faculty.name}</Text>
                  </Callout>
                </Marker>
              ))}
            </>
          )}
        </MapView>
      )}
    </>
  );
}