import { useState } from "react";
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  View,
  Text,
  Image,
} from "react-native";
import { router } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { FIREBASE_AUTH } from "../../firebase/config";

const image = require("../../../assets/images/logosinfindo.png");

export default function PasswordReset() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const onForgotPasswordPress = async () => {
    setLoading(true);

    try {
      await sendPasswordResetEmail(FIREBASE_AUTH, email);

      alert("Email to reset password sent!");

      router.push("/auth/sign-in");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const onCancelPress = () => {
    router.push("/auth/sign-in");
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <Image
        source={image}
        style={{ width: 400, height: 300, marginTop: 65, marginBottom: -40 }}
      />
      <View style={styles.backgroundContainer}>
        <View style={styles.innerContainer}>
          {/* Rounded white block for login details */}
          <View style={styles.loginBlock}>
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor="#aaaaaa"
              onChangeText={(text) => setEmail(text)}
              value={email}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.button}
              disabled={loading}
              onPress={onForgotPasswordPress}
            >
              <Text style={styles.buttonTitle}>
                {loading ? "Loading..." : "ENVIAR"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={loading}
              onPress={onCancelPress}
              style={styles.button}
            >
              <Text style={styles.buttonTitle}>
                {loading ? "Loading..." : "CANCELAR"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#7b56b5",
  },
  backgroundContainer: {
    flex: 1, // Make background fill entire screen
    alignItems: "center", // Center login block horizontally
    justifyContent: "center", // Center login block vertically
    justifyContent: "flex-end",
  },

  innerContainer: {
    width: "100%",
    backgroundColor: "white", // White block background
    borderTopLeftRadius: 33, // Set rounded corners for the top-left edge
    borderTopRightRadius: 33, // Set rounded corners for the top-right edge
    paddingTop: 73,
    padding: 30,
    height: "95%",
    justifyContent: "flex-start",
  },
  input: {
    height: 48,
    borderRadius: 50,
    overflow: "hidden",
    backgroundColor: "#f3f5f7",
    marginTop: 10,
    marginBottom: 10,
    paddingLeft: 20,
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 10,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  footerView: {
    marginTop: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 16,
    color: "#2e2e2d",
  },
  footerLink: {
    color: "#8662B9",
    fontWeight: "bold",
    fontSize: 16,
  },
});
