import { StyleSheet, Text, View, Image, TouchableOpacity } from "react-native";
import { router } from "expo-router";

const image = require("../../../assets/images/logosinfindo.png");

export default function AuthPage() {
  const SignInPress = () => {
    router.push("/auth/sign-in");
  };

  const RegiterPress = () => {
    router.push("/auth/register");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenid@ a</Text>
      <Image
        source={image}
        style={{
          width: 400,
          height: 200,
          marginTop: -50,
        }}
      />
      <TouchableOpacity style={styles.button} onPress={SignInPress}>
        <Text style={styles.buttonTitle}>{"INICIAR SESION"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={RegiterPress}>
        <Text style={styles.buttonTitle}>{"REGISTRARSE"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#7b56b5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
  },
  link: {
    marginTop: 10,
  },
  linkText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 10,
    marginBottom: 10,
    height: 48,
    width: 250,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 10,
    height: 48,
    width: 200,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
