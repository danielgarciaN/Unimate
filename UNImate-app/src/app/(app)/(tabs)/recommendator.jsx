import React, { useState } from 'react';
import { Text, ScrollView, StyleSheet, View, TouchableOpacity } from 'react-native';
import { Link, router } from "expo-router";
import { useAuth } from "../../../context/auth-ctx";
import ActivarPortal from "../../../components/ActivarPortal";
import { Ionicons } from "@expo/vector-icons";

export default function RecommendatorTab() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const goFormulario = () => {
    router.push("/recommendator-form");
  };

  const goRecomendatios = () => {
    router.push("/get-recommendations");
  };

  return (
    <View style={styles.container}>
      {user.portal && user.university && user.faculty && user.degree && user.description && user.location ? (
        <ScrollView contentContainerStyle={styles.recommendatorContainer}>
          {user.recommendatorForm ? (
            <>
              <Text style={styles.title}>BIENVENIDO DE NUEVO AL </Text>
              <Text style={styles.subtitle}>RECOMENDADOR DE PERFILES</Text>
              <Text style={styles.description}>Pulsa el siguiente botón para empezar a recibir recomendaciones de usuarios similares a ti.</Text>
              
              <Text style={styles.linkText}>Empezar</Text>
              <Ionicons name="arrow-down-outline" size={40} color="#7b58b2" />
              <TouchableOpacity
                  style={styles.button}
                  disabled={loading}
                  onPress={goRecomendatios}
              >
                  <Ionicons name="people-outline" size={48} color="white" />
              </TouchableOpacity>
              <Link href={{ pathname: "/recommendator-form" }} style={styles.link}>
                <Text style={styles.linkText}>Modificar preferencias</Text>
              </Link>
            </>
          ) : (
            <>
              <View style={styles.recommendatorContainer}>
                <Text style={styles.title}>BIENVENIDO AL</Text>
                <Text style={styles.subtitle}>RECOMENDADOR DE PERFILES</Text>
                <Text style={styles.description}>
                  Para participar, primero deberás responder a un formulario con tus preferencias para que te podamos conocer mejor y mostrarte perfiles que te puedan interesar.
                </Text>
                <Text style={styles.linkText}>Accede al formulario</Text>
                <Ionicons name="arrow-down-outline" size={30} color="#7b58b2" />
                <TouchableOpacity
                  style={styles.button}
                  disabled={loading}
                  onPress={goFormulario}
                >
                  <Ionicons name="log-out-outline" size={48} color="white" />
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.portalContainer}>
          <ActivarPortal />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101011",  // Fondo negro general para el recomendador
  },
  recommendatorContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    backgroundColor: "#101011",
  },
  portalContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: "#faf4ff",  // Fondo claro para el portal
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#7b58b2',
    textAlign: 'center',
    marginBottom: '20%',
    marginHorizontal: '5%',
  },
  description: {
    fontSize: 17,
    color: '#FFFFFF',
    textAlign: 'center',
    margin: '6%',
    marginBottom: '20%',
    fontWeight: '200',
  },
  link: {
    marginTop: 20,
    alignItems: 'center',
  },
  button: {
    marginTop: "3%",
    backgroundColor: '#7b58b2',
    borderRadius: 50,
    padding: 10,
  },
  linkText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: '3%',
  },
});
