import { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../../../context/auth-ctx";
import { collection, doc, updateDoc } from "firebase/firestore";
import {
  FIREBASE_AUTH,
  FIREBASE_STORAGE,
  FIRESTORE_DB,
} from "../../../firebase/config";
import {
  ref,
  getDownloadURL,
  uploadBytesResumable,
  deleteObject,
} from "firebase/storage";
import * as ImagePicker from "expo-image-picker";
import { updateProfile } from "firebase/auth";
import { ProfileImageEditor } from "../../../components/ProfileImageEditor";
import { Ionicons } from "@expo/vector-icons";

export default function ProfileEditorPage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const [profileImage, setProfileImage] = useState(
    user?.profilePhotoUrl || null
  );
  const [formState, setFormState] = useState({
    fullName: user.fullName || "",
    username: user.username || "",
    email: user.email || "",
    description: user.description || "",
    location: user.location || "",
    portal: user.portal || false,
  });

  useEffect(() => {
    setFormState({
      fullName: user.fullName || "",
      username: user.username || "",
      email: user.email || "",
      description: user.description || "",
      location: user.location || "",
      portal: user.portal || false,
    });
  }, [user]);

  // Create a separate state for form data
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    description: user.description,
    location: user.location,
    portal: user.portal,
  });

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const docRef = doc(FIRESTORE_DB, "users", user.id);
      await updateDoc(docRef, formState);
      setUser({ ...user, ...formState, profilePhotoUrl: profileImage });
      await updateProfile(FIREBASE_AUTH.currentUser, {
        displayName: formState.fullName,
        photoURL: profileImage,
      });
      alert("Perfil actualizado con éxito.");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error al actualizar el perfil.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    setLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        const storageRef = ref(
          FIREBASE_STORAGE,
          `profile-photos/${user?.id}.jpg`
        );
        const uploadTask = uploadBytesResumable(storageRef, blob);

        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log("Upload is " + progress + "% done");
            switch (snapshot.state) {
              case "paused":
                console.log("Upload is paused");
                break;
              case "running":
                console.log("Upload is running");
                break;
            }
          },
          (error) => {
            alert(error.message);
          },
          async () => {
            const profilePhotoUrl = await getDownloadURL(
              uploadTask.snapshot.ref
            );
            console.log("File available at", profilePhotoUrl);
            setProfileImage(profilePhotoUrl);
          }
        );
      }
    } catch (error) {
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async () => {
    setLoading(true);
    try {
      const storageRef = ref(
        FIREBASE_STORAGE,
        `profile-photos/${user?.id}.jpg`
      );
      await deleteObject(storageRef);
      setProfileImage(null);
    } catch (error) {
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <ScrollView style={styles.container}>
        <View style={styles.profileSection}>
          <ProfileImageEditor
            profileImage={profileImage}
            onPickImage={pickImage}
          />
          {profileImage && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={deleteImage}
              disabled={loading}
            >
              <View style={styles.iconCircle}>
                <Ionicons name="trash-outline" size={24} color="#8c4ed6" />
              </View>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            value={formState.fullName}
            onChangeText={(text) =>
              setFormState({ ...formState, fullName: text })
            }
            placeholder="Nombre Completo"
            style={styles.input}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Nombre de usuario</Text>
          <TextInput
            value={formState.username}
            onChangeText={(text) =>
              setFormState({ ...formState, username: text })
            }
            placeholder="Nombre de Usuario"
            style={styles.input}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={formState.email}
            onChangeText={(text) => setFormState({ ...formState, email: text })}
            placeholder="Email"
            style={styles.input}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Descripción</Text>
          <TextInput
            value={formState.description}
            onChangeText={(text) =>
              setFormState({ ...formState, description: text })
            }
            placeholder="Descripción"
            style={styles.input}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Ubicación (opcional)</Text>
          <TextInput
            value={formState.location}
            onChangeText={(text) =>
              setFormState({ ...formState, location: text })
            }
            placeholder="Ubicación"
            style={styles.input}
          />
        </View>

        <View style={styles.portalSection}>
          <Ionicons name="person-add-outline" size={24} color="#8c4ed6" />
          <Text style={styles.portalText}>
            Portal de perfiles {formState.portal ? "activado" : "desactivado"}
          </Text>
          <Switch
            trackColor={{ false: "#767577", true: "#A67BDB" }}
            thumbColor={formState.portal ? "white" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={(value) =>
              setFormState({ ...formState, portal: value })
            }
            value={formState.portal}
          />
        </View>

        <TouchableOpacity
          style={styles.button}
          disabled={loading}
          onPress={handleUpdate}
        >
          <Text style={styles.buttonTitle}>Actualizar Perfil</Text>
        </TouchableOpacity>

        <View
          style={styles.separator}
          lightColor="#eee"
          darkColor="rgba(255,255,255,0.1)"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 40,
    height: 40,
    backgroundColor: "#FFF",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileSection: {
    position: "relative",
    alignItems: "center",
  },
  deleteButton: {
    position: "absolute",
    right: "35%",
    bottom: "-13%",
    backgroundColor: "transparent",
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#faf4ff",
  },
  inputContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingTop: 15,
    paddingBottom: 5,
  },
  input: {
    fontSize: 16,
    height: 40,
    width: "100%",
  },
  editButtonText: {
    color: "#ffffff",
    fontSize: 16,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: "80%",
  },
  innerContainer: {
    width: "80%",
  },
  label: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 20,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
  },
  editButton: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 100,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  portalSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EFE5F1",
    borderRadius: 15,
    padding: 15,
    marginTop: "9%",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  portalText: {
    fontSize: 16,
    color: "#8c4ed6",
    flex: 1,
    marginLeft: 10,
  },
});
