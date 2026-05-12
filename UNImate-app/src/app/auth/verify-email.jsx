import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
} from "react-native";
import { useAuth } from "../../context/auth-ctx";
import { router } from "expo-router";
import { GoBackArrowAuthFlux } from "../../components/GoBackArrowAuthFlux";

const image = require("../../../assets/images/logosinfindo.png");

export default function VerifyEmail() {
  const { sendVerificationEmail, checkEmailVerified } = useAuth();

  const onEmailVerifiedPress = async () => {
    const verified = await checkEmailVerified();

    if (!verified) {
      alert("Email is not verified yet.");
    }
  };

  const onResendVerificationEmailPress = async () => {
    await sendVerificationEmail();

    alert("Verification email sent. Check your inbox.");
  };

  const goBack = () => {
    router.push("/auth/register");
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <Image
        source={image}
        style={{ width: 400, height: 200, marginTop: 100 }}
      />
      <GoBackArrowAuthFlux />
      <View style={styles.backgroundContainer}>
        <View style={styles.innerContainer}>
          {/*Rounded white block for login details*/}
          <View style={styles.loginBlock}>
            <Text style={styles.title}>VERIFICACIÓN</Text>
            <View style={styles.subtitleContainer}>
              <Text style={styles.subtitle}>
                Te hemos enviado un e-mail de confirmación.
              </Text>
            </View>
            <Text
              style={styles.linkText}
              onPress={onResendVerificationEmailPress}
            >
              Reenviar correo
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={onEmailVerifiedPress}
            >
              <Text style={styles.buttonTitle}>Verificar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={goBack}>
              <Text style={styles.buttonTitle}>Cancelar</Text>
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
  title: {
    color: "#7b56b5", // Texto blanco
    fontSize: 20, // Tamaño de fuente del título
    fontWeight: "bold", // Negrita para el título
    marginBottom: 10, // Espacio debajo del título
    marginTop: -50,
    textAlign: "center", // Texto centrado
  },
  linkText: {
    color: "black", // Color del texto del enlace
    marginTop: 20, // Espaciado superior
    marginBottom: 20, // Espaciado inferior
    fontSize: 16, // Tamaño de la fuente
    textAlign: "center", // Texto centrado
    fontWeight: "bold", // Negrita para el título
  },
  subtitle: {
    color: "#333", // Color de texto oscuro para contraste
    fontSize: 16, // Tamaño de la fuente del subtítulo
    padding: 15, // Espaciado interno para el rectángulo
    backgroundColor: "#E7E2E1", // Color de fondo gris claro para el rectángulo
    borderRadius: 10, // Esquinas redondeadas del rectángulo
    marginTop: 50,
    overflow: "hidden", // Previene que los hijos se salgan del borde redondeado
    width: "90%", // Ancho del rectángulo, puede ser ajustado según necesidad
    textAlign: "center", // Centrado del texto dentro del rectángulo
    marginBottom: 30, // Espaciado debajo del rectángulo
    textAlign: "center", // Texto centrado
    alignSelf: "center",
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    width: 250,
  },
  buttonTitle: {
    color: "white",
    fontSize: 16,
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
