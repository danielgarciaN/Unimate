import { useState } from "react";
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  View,
  Text,
  Image,
  Platform,
  ScrollView,
} from "react-native";
import { Link } from "expo-router";
import { useAuth } from "../../context/auth-ctx";

const image = require("../../../assets/images/logosinfindo.png");

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onLoginPress = async () => {
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Image
          source={image}
          style={{
            width: 400,
            height: 300,
            marginTop: 65,
            marginBottom: -40,
          }}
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
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor="#aaaaaa"
                secureTextEntry
                onChangeText={(text) => setPassword(text)}
                value={password}
                autoCapitalize="none"
              />
              <View style={styles.footerView}>
                <Link
                  href={{
                    pathname: "/auth/password-reset",
                  }}
                >
                  <Text style={styles.forgotText}>
                    {"RESTABLECER CONTRASEÑA"}
                  </Text>
                </Link>
              </View>
              <TouchableOpacity
                style={styles.button}
                disabled={loading}
                onPress={onLoginPress}
              >
                <Text style={styles.buttonTitle}>
                  {loading ? "Loading..." : "INICIAR SESION"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.footerView}>
              <Link
                href={{
                  pathname: "/auth/register",
                }}
              >
                <Text style={styles.footerText}>
                  ¿No estás registrado?{" "}
                  <Text style={styles.footerLink}>Registrate</Text>
                </Text>
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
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
  forgotText: {
    marginTop: 20,
    marginBottom: 30,
    alignItems: "center",
    color: "#8662B9",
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
