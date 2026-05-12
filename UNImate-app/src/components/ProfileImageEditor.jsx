import { Ionicons } from "@expo/vector-icons";
import { View, Image, TouchableOpacity, Text, StyleSheet } from "react-native";

export const ProfileImageEditor = ({
  profileImage,
  width = 100,
  height = 100,
  onDelete,
  onPickImage,
}) => {
  return (
    <View style={styles.container}>
      {profileImage ? (
        <>
          <Image
            source={{ uri: profileImage }}
            style={{ width, height, borderRadius: width / 2 }}
          />
          {onDelete && (
            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
              <Text style={styles.deleteButtonText}>Delete Image</Text>
            </TouchableOpacity>
          )}
        </>
      ) : (
        <TouchableOpacity
          style={[styles.blankImage, { width, height }]}
          onPress={onPickImage}
        >
          <Ionicons name="person-circle" size={width} color="#C4C4C4" />
          <Text style={styles.pickImageText}>Pick Image</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "#FF3B30",
    padding: 5,
    borderRadius: 5,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  blankImage: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#CCCCCC",
    borderRadius: 50,
    overflow: "hidden",
  },
  defaultImage: {
    width: "100%",
    height: "100%",
  },
  pickImageText: {
    position: "absolute",
    color: "white",
    fontWeight: "bold",
  },
});
