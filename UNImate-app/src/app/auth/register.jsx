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
import { collection, getDocs, query, where } from "firebase/firestore";
import { FIRESTORE_DB } from "../../firebase/config";
import VerifyMatricula from "./verify-enrollment";

const image = require("../../../assets/images/logosinfindo.png");

export default function Register() {
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [matriculaVerified, setMatriculaVerified] = useState(false);
  const [value, setValue] = useState(null);
  

  const onRegisterPress = async () => {
    if (!fullName || !username || !email || !password || !confirmPassword) {
      alert("Please fill in all fields.");
      return;
    }
    
    if (!matriculaVerified) {
      if (value === 1) {
        
        alert("Verifica que tu nombre completo esté en la imagen.");
      } else if (value === 2) {
        
        alert("Verifica que el año de tu matricula esté en la imagen o que sea del año actual.");
      } else if (value === 3) {
        
        alert("Verifica que la palabra 'matricula' esté en la imagen.");
      } else {
        
        alert("Verifica antes la matricula.");
      }
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (password !== confirmPassword) {
      alert("Passwords don't match.");
      return;
    }

    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    const usersRef = collection(FIRESTORE_DB, "users");
    const q = query(usersRef, where("username", "==", username));
    try {
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        alert("Username already exists. Please choose a different username.");
        setLoading(false);
        return;
      }

      await register(email, password, fullName, username);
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
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
      >
        <View style={styles.backgroundContainer}>
          <Image source={image} style={{ width: 400, height: 200 }} />
          <View style={styles.innerContainer}>
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor="#aaaaaa"
              onChangeText={(text) => setFullName(text)}
              value={fullName}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Nombre de usuario"
              placeholderTextColor="#aaaaaa"
              onChangeText={(text) => setUsername(text)}
              value={username}
              autoCapitalize="none"
            />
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
            <TextInput
              style={styles.input}
              placeholder="Confirmar Contraseña"
              placeholderTextColor="#aaaaaa"
              secureTextEntry
              onChangeText={(text) => setConfirmPassword(text)}
              value={confirmPassword}
              autoCapitalize="none"
            />
            <VerifyMatricula
              fullName={fullName}
              onVerification={(verified, value) => {
                setMatriculaVerified(verified);
                setValue(value);
              }}
            />
            <TouchableOpacity
              style={styles.button}
              disabled={loading}
              onPress={onRegisterPress}
            >
              <Text style={styles.buttonTitle}>
                {loading ? "Loading..." : "CREAR CUENTA"}
              </Text>
            </TouchableOpacity>
            <View style={styles.footerView}>
              <Link
                href={{
                  pathname: "/auth/sign-in",
                }}
              >
                <Text style={styles.footerText}>
                  ¿Ya tienes una cuenta?{" "}
                  <Text style={styles.footerLink}>Iniciar sesión</Text>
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
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    justifyContent: "flex-end",
  },
  innerContainer: {
    width: "100%",
    backgroundColor: "white",
    borderTopLeftRadius: 33,
    borderTopRightRadius: 33,
    paddingTop: 73,
    padding: 30,
    height: "70%",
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
