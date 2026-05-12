import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Dimensions,
  Linking,
} from "react-native";
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { collection, doc, getDoc } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import Modal from "react-native-modal";
import { Ionicons } from "@expo/vector-icons";

export const ImageWithTextOverlay = ({ source, title, location }) => {
  return (
    <View style={styles.overlayContainer}>
      <Image source={source} style={styles.backgroundImage} />
      <View style={styles.textOverlayContainer}>
        <Text style={styles.imageTitle}>{title}</Text>
        <View style={styles.locationContainer}>
          <Ionicons name="location-sharp" size={15} color="blue" />
          <Text style={styles.locationText}>{location}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F4EEF8",
    padding: 16,
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
    alignSelf: "center",
  },
  subHeader: {
    backgroundColor: "white",
    color: "#363636",
    fontSize: 16,
    fontWeight: "bold",
    paddingVertical: 10,
    paddingHorizontal: 90,
    borderRadius: 12,
    borderColor: "#8662B9",
    borderWidth: 0.7,
    overflow: "hidden",
    elevation: 5,
    alignSelf: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  interestPoint: {
    backgroundColor: "#B4A2CD",
    padding: 16,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 8,
    alignItems: "center",
  },
  interestPointText: {
    fontSize: 16,
  },
  faqHeader: {
    fontSize: 18,
    fontWeight: "600",
    color: "#363337",
    borderBottomColor: "#BDBCBC",
    borderBottomWidth: 1,
    marginTop: 16,
    marginBottom: 25,
  },
  faqItem: {
    borderBottomColor: "#BDBCBC",
    borderBottomWidth: 1,
    paddingBottom: 8,
    marginBottom: 20,
  },
  faqQuestion: {
    fontSize: 16,
    color: "#555",
    fontWeight: "500",
  },
  placesContainer: {
    marginTop: 16,
  },
  placeItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
  },
  placeImage: {
    width: Dimensions.get("window").width - 32,
    height: 200,
    borderRadius: 10,
    marginBottom: 8,
  },
  placeName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  placeAddress: {
    fontSize: 14,
    color: "#666",
  },
  modalContainer: {
    backgroundColor: "white",
    padding: 22,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    maxHeight: Dimensions.get("window").height * 0.75,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 20,
  },
  modalHandleBar: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 10,
    alignSelf: "center",
  },
  placeContainer: {
    marginBottom: 20,
  },
  placeImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  placeName: {
    fontSize: 15,
    fontWeight: "bold",
  },
  placeAddress: {
    fontSize: 12,
  },
  closeButton: {
    padding: 10,
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 16,
    color: "#0000ff",
  },
  overlayContainer: {
    position: "relative",
    width: "100%",
    height: 200,
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  textOverlayContainer: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    padding: 10,
    borderRadius: 10,
  },
  imageTitle: {
    fontWeight: "bold",
    color: "#000",
    fontSize: 18,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  locationText: {
    marginLeft: 5,
    color: "#000",
    fontSize: 14,
  },
});

export default function SaberMasUniversity({ id: universityId }) {
  const [university, setUniversity] = useState(null);
  const [showPlaces, setShowPlaces] = useState(false);
  const [placesType, setPlacesType] = useState(null);
  const [placesData, setPlacesData] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const fetchUniversities = async () => {
      try {
        const colRef = collection(FIRESTORE_DB, "university");
        const docRef = doc(colRef, universityId);
        const docSnapshot = await getDoc(docRef);
        if (docSnapshot.exists) {
          setUniversity(docSnapshot.data());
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

  const handlePress = (title, places) => {
    setShowPlaces(true);
    setPlacesType(title);
    setPlacesData(places);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  return (
    <ScrollView style={styles.container}>
      {university && (
        <View>
          <Text style={styles.header}>{university.name}</Text>
          <Text style={styles.subHeader}>Puntos de interés</Text>

          <TouchableOpacity
            style={styles.interestPoint}
            onPress={() =>
              handlePress("Instalaciones deportivas", university.sports)
            }
          >
            <Text style={styles.interestPointText}>
              Instalaciones deportivas
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.interestPoint}
            onPress={() => handlePress("Bares", university.bars)}
          >
            <Text style={styles.interestPointText}>Bares</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.interestPoint}
            onPress={() => handlePress("Residencias", university.residences)}
          >
            <Text style={styles.interestPointText}>Residencias</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.interestPoint}
            onPress={() => handlePress("Bibliotecas", university.libraries)}
          >
            <Text style={styles.interestPointText}>Bibliotecas</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.interestPoint}
            onPress={() => handlePress("Otros", university.others)}
          >
            <Text style={styles.interestPointText}>Otros</Text>
          </TouchableOpacity>

          <Text style={styles.faqHeader}>Preguntas Frecuentes</Text>
          {university.doubts.map((doubt, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => Linking.openURL(doubt.answer)}
              style={styles.faqItem}
            >
              <Text style={styles.faqQuestion}>{doubt.question}</Text>
            </TouchableOpacity>
          ))}
          {showPlaces && (
            <LugaresDeInteres
              title={placesType}
              places={placesData}
              isVisible={modalVisible}
              onClose={handleCloseModal}
            />
          )}
        </View>
      )}
    </ScrollView>
  );
}

function LugaresDeInteres({ title, places, isVisible, onClose }) {
  const [placesPictures, setPlacesPictures] = useState([]);

  useEffect(() => {
    const getImages = async () => {
      if (places) {
        const storage = getStorage();
        const pictures = [];
        for (const place of places) {
          let storageRef;
          if (place.photo) {
            storageRef = ref(storage, `places_photos/${place.photo}`);
          } else {
            storageRef = ref(storage, `places_photos/default.jpg`);
          }
          const url = await getDownloadURL(storageRef);
          pictures.push(url);
        }
        setPlacesPictures(pictures);
      }
    };

    getImages();
  }, [places]);

  return (
    <Modal
      isVisible={isVisible}
      style={{ justifyContent: "flex-end", margin: 0 }}
      swipeDirection="down"
      onSwipeComplete={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHandleBar} />
        <Text style={styles.modalTitle}>{title}</Text>
        <ScrollView>
          {places.map((item, index) => (
            <View key={index} style={styles.placeContainer}>
              <Image
                source={{ uri: placesPictures[index] }}
                style={styles.placeImage}
              />
              <View style={styles.textOverlayContainer}>
                <Text style={styles.placeName}>{item.name}</Text>
                <Text style={styles.placeAddress}>{item.address}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}
