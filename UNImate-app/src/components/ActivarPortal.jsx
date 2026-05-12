import React, { useState } from "react";
import { Text, View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function ActivarPortal() {
  const [loading, setLoading] = useState(false);

  const goPerfil = () => {
    router.push("/users/profile");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="toggle-outline" size={100} color="black" />
      </View>
      <Text style={styles.instructionText}>Para participar en el portal de perfiles:</Text>
      
      <View style={styles.stepContainer}>
        <Text style={styles.stepNumber}>1. </Text>
        <Text style={styles.stepText}>
          Ve a <Text style={styles.specialWords}>Editar Perfil</Text> e indica tu nombre y tu ubicación.
        </Text>
      </View>

      <View style={styles.stepContainer}>
        <Text style={styles.stepNumber}>2. </Text>
        <Text style={styles.stepText}>
          Activa la opción de <Text style={styles.specialWords}>Portal de perfiles recomendados</Text> en el editor de perfil.
        </Text>
      </View>

      <View style={styles.stepContainer}>
        <Text style={styles.stepText}>
          <Text style={styles.stepNumber}>3. </Text> En tu perfil, ve a la opción de <Text style={styles.specialWords}>Editar Estudios</Text> y rellena el formulario seleccionando cuáles son tus <Text style={styles.specialWords}>estudios</Text>.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        disabled={loading}
        onPress={goPerfil}
      >
        <Text style={styles.buttonText}>Visitar Perfil</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: "#faf4ff",
    height: "100%",
  },
  iconContainer: {
    marginBottom: 20,
  },
  instructionText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: '10%',
    fontWeight: 'bold',
    
  },
  stepContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'justify',
    marginBottom: '8%',
  },
  stepNumber: {
    fontSize: 16,
    color: '#000',
  },
  stepText: {
    fontSize: 16,
    textAlign: 'center', // Centro el texto en la pantalla
  },
  specialWords: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#B785DA',
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 80,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "70%",
    alignSelf: "center",
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
});
