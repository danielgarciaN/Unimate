import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Button,
  StyleSheet,
  Text,
  SafeAreaView,
  Modal,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

function Enrollment({ fullName, onVerification }) {
  const [image, setImage] = useState(null);
  const [extractedText, setExtractedText] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const pickImageCamera = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      base64: true,
      allowsMultipleSelection: false,
    });
    if (!result.cancelled) {
      if (!result.assets || !result.assets[0]) return;

      performOCR(result.assets[0]);
      setImage(result.assets[0].uri);
    } else {
      // Handle case where image selection is cancelled
      console.log("Image selection cancelled");
    }
  };

  const performOCR = (file) => {
    if (!file) {
      // Handle case where file is null
      console.log("No image selected");
      return;
    }

    let myHeaders = new Headers();
    myHeaders.append("apikey", "UdhNRD8HL953a5nDEIoXpDT0QYq6IvQl");
    myHeaders.append("Content-Type", "multipart/form-data");

    let raw = file;
    let requestOptions = {
      method: "POST",
      redirect: "follow",
      headers: myHeaders,
      body: raw,
    };

    fetch("https://api.apilayer.com/image_to_text/upload", requestOptions)
      .then((response) => response.json())
      .then((result) => {
        setExtractedText(result["all_text"]);
        const normalize = (str) =>
          str
            .toLowerCase()
            .replace(/\s+/g, "")
            .replace(/[^a-záéíóúñ0-9]/gi, "");

        const normalizedResult = normalize(result["all_text"]);
        const nameComponents = fullName
          .split(" ")
          .map((name) => normalize(name));
        const allComponentsPresent = nameComponents.every((name) =>
          normalizedResult.includes(name)
        );
        const containsYear =
          normalizedResult.includes("2023") ||
          normalizedResult.includes("2024");
        const containsMatricula =
          normalizedResult.includes("matricula") ||
          normalizedResult.includes("matrícula") ||
          normalizedResult.includes("enrollment");
        console.log(normalizedResult);
        if (allComponentsPresent && containsYear && containsMatricula) {
          onVerification(true);
        } else {
          if (!allComponentsPresent) return onVerification(false, 1);
          if (!containsYear) return onVerification(false, 2);
          if (!containsMatricula) return onVerification(false, 3);
          onVerification(false);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        onVerification(false);
      });
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  const handleButtonClick = () => {
    setModalVisible(true);
  };

  return (
    <SafeAreaView>
      <Button title="Coge imagen de la matrícula" onPress={handleButtonClick} />
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          Alert.alert("Modal has been closed.");
          setModalVisible(!modalVisible);
        }}
      >
        <View style={styles.modalBackground}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Aquí están las indicaciones:</Text>
              <Text style={styles.modalText}>
                · Selecciona una imagen de la <Text style={styles.highlightedText}>matrícula</Text> universitaria 
                <Text style={styles.highlightedText}> actual</Text>.
              </Text>
              <Text style={styles.modalText2}>
                · La matrícula tiene que ser <Text style={styles.highlightedText}>legible</Text>.
              </Text>
              <Text style={styles.modalText}>
                · Tiene que ser una imagen donde salga el <Text style={styles.highlightedText}> encabezado por completo </Text>.
              </Text>
              <Text style={styles.modalText}>
                · Por cuestiones legales de información sensible, la imagen no
                se guardará.
              </Text>

              <TouchableOpacity
                  style={styles.button}
                  onPress={() => {
                    handleModalClose();
                    pickImageCamera();
                  }}
                >
                  <Text style={styles.buttonText}>Aceptar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <StatusBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    marginBottom: 16,
    fontSize: 16,
    textAlign: "center",
    fontWeight: 'bold',
  },
  modalText: {
    marginBottom: 15,
    textAlign: "justify",
  },
  modalText2: {
    marginBottom: 15,
    textAlign: "justify",
    marginLeft: "-29%"
  },
  highlightedText: {
    fontWeight: "bold",
    color: "#AB74D1", // Lila claro
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: '6%',
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    margin: '10%'
  },
});

export default Enrollment;
