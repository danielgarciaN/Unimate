import { StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export function GoBackArrow({ routeBack }) {
  return (
    <TouchableOpacity
      style={styles.goBackArrow}
      onPress={() => {
        if (routeBack) {
          router.push(routeBack);
        } else if (router.canGoBack()) {
          router.back();
        }
      }}
    >
      <Ionicons name="chevron-back" size={30} color="black" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  goBackArrow: {
    marginLeft: -15,
  },
});
