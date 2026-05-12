import React, { useEffect, useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import { collection, doc, getDoc } from 'firebase/firestore';
import { FIRESTORE_DB } from "../firebase/config";

export default function MapScreen({ facultyId }) {
  const [facultyData, setFacultyData] = useState(null);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const colRef = collection(FIRESTORE_DB, "faculties");
        const docRef = doc(colRef, facultyId);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists) {
          setFacultyData(docSnapshot.data());
        } else {
          alert("El documento no existe");
        }
      } catch (error) {
        alert(error);
      }
    };

    if (facultyId) {
      fetchFaculty();
    }
  }, [facultyId]);

  return (
    <>
      { facultyData && (
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: facultyData.latitude,
            longitude: facultyData.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{ 
                latitude: facultyData.latitude,
                longitude: facultyData.longitude
            }}
            title={facultyData.name}
            pinColor="blue"
          />
        </MapView>
      )}
    </>
  );
}