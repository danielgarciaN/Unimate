import { StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { router } from "expo-router";

import { useAuth } from "../context/auth-ctx";

export function GoBackArrowAuthFlux() {
  const { setUser } = useAuth();


  return (
    <FontAwesome
      name="arrow-left"
      size={25}
      color="black"
      style={styles.goBackArrow}
      onPress={() => {
        setUser(null);
        router.push("/auth/register");
      }}
    />
  );
}

const styles = StyleSheet.create({
  goBackArrow: {
    position: "absolute",
    top: "7%",
    left: "5%",
  },
});
