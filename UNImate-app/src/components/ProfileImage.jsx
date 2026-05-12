import { Ionicons } from "@expo/vector-icons";
import { View, Image, StyleSheet } from "react-native";

export const ProfileImage = ({ profileImage, width = 50, height = 50 }) => {
  return (
    <View style={styles.container}>
      {profileImage ? (
        <Image
          source={{ uri: profileImage }}
          style={{ width, height, borderRadius: 50 }}
        />
      ) : (
        <View style={[styles.blankImage, { width, height }]}>
          <Ionicons name="person-circle" size={width} color="#C4C4C4" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  blankImage: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#CCCCCC",
    borderRadius: 50,
    overflow: "hidden",
  },
});
