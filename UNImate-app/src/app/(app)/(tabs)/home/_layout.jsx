import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Image } from "react-native";
import { Stack, usePathname, useRouter, useGlobalSearchParams } from "expo-router"; // Asegúrate de tener useRouter importado si es necesario
import ProfileLink from "../../../../components/ProfileLink";
import { GoBackArrow } from "../../../../components/GoBackArrow";

const unimateLogo = require("../../../../../assets/images/logo-vertical.jpg");
const logoSinFondo = require("../../../../../assets/images/logosinfindo.png");

export default function HomeLayout() {
  const currentPath = usePathname();
  const router = useRouter();  // Asegúrate de usar useRouter() si es disponible en tu configuración
  const [activeView, setActiveView] = useState('Lista'); // Estado inicial para 'Lista'
  const { universityId, facultyId } = useGlobalSearchParams()

  useEffect(() => {
    const changeActiveView = async () => {
      if (
        currentPath === "/home/map-list-university" ||
        currentPath === "/home/map-faculties" ||
        currentPath === "/home/map-faculty"
      ) {
        setActiveView("Mapa")
      }
      else {
        setActiveView("Lista")
      }
    };

    changeActiveView();
  }, [currentPath]);

  // Función para renderizar el encabezado adecuado según la ruta activa
  const renderHeader = () => {
    if (currentPath === "/home") {
      return (
        <View style={styles.headerImage}>
          <Image source={unimateLogo}/>
          <Image
            source={logoSinFondo} 
            style={styles.overlayImage}
            resizeMode="contain"
          />
        </View>
      );
    } else if (
      currentPath === "/home/university-list" ||
      currentPath === "/home/map-list-university"
    ) {
      return (
        <View style={styles.header}>
          <GoBackArrow />
          <View style={styles.switchContainer}>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Mapa' ? styles.activeButton : null]}
              onPress={() => {
                router.push("/home/map-list-university");
              }}
            >
              <Text style={activeView === 'Mapa' ? styles.activeButtonText : styles.switchButtonText}>Mapa</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Lista' ? styles.activeButton : null]}
              onPress={() => {
                router.push("/home/university-list");
              }}
            >
              <Text style={activeView === 'Lista' ? styles.activeButtonText : styles.switchButtonText}>Lista</Text>
            </TouchableOpacity>
          </View>
          <ProfileLink />
        </View>
      );
    } else if (
      currentPath === "/home/university-profile" ||
      currentPath === "/home/map-faculties"
    ) {
      return (
        <View style={styles.header}>
          <GoBackArrow />
          <View style={styles.switchContainer}>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Mapa' ? styles.activeButton : null]}
              onPress={() => {
                router.push({
                  pathname: "/home/map-faculties",
                  params: { universityId },
                });
              }}
            >
              <Text style={activeView === 'Mapa' ? styles.activeButtonText : styles.switchButtonText}>Mapa</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Lista' ? styles.activeButton : null]}
              onPress={() => {
                router.push({
                  pathname: "/home/university-profile",
                  params: { universityId },
                });
              }}
            >
              <Text style={activeView === 'Lista' ? styles.activeButtonText : styles.switchButtonText}>Perfil</Text>
            </TouchableOpacity>
          </View>
          <ProfileLink />
        </View>
      );
    } else if (
      currentPath === "/home/faculty-profile" ||
      currentPath === "/home/map-faculty"
    ) {
      return (
        <View style={styles.header}>
          <GoBackArrow />
          <View style={styles.switchContainer}>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Mapa' ? styles.activeButton : null]}
              onPress={() => {
                router.push({
                  pathname: "/home/map-faculty",
                  params: { facultyId },
                });
              }}
            >
              <Text style={activeView === 'Mapa' ? styles.activeButtonText : styles.switchButtonText}>Mapa</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.switchButton, activeView === 'Lista' ? styles.activeButton : null]}
              onPress={() => {
                router.push({
                  pathname: "/home/faculty-profile",
                  params: { facultyId },
                });
              }}
            >
              <Text style={activeView === 'Lista' ? styles.activeButtonText : styles.switchButtonText}>Perfil</Text>
            </TouchableOpacity>
          </View>
          <ProfileLink />
        </View>
      );
    } else {
      return (
        <View style={styles.header}>
          <GoBackArrow />
          <ProfileLink />
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      {renderHeader()}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="university-list" options={{ headerShown: false }} />
        <Stack.Screen name="university-profile" options={{ headerShown: false }} />
        <Stack.Screen name="university-know-more" options={{ headerShown: false }} />
        <Stack.Screen name="faculty-profile" options={{ headerShown: false }} />
        <Stack.Screen name="map-list-university" options={{ headerShown: false }} />
        <Stack.Screen name="degree-profile" options={{ headerShown: false }} />
        <Stack.Screen name="map-faculties" options={{ headerShown: false }} />
        <Stack.Screen name="map-faculty" options={{ headerShown: false }} />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#7b58b2",
  },
  headerImage:{
    alignItems: "center",
    width: '100%',
    height: 150,
    paddingBottom: '10%',
    
  },
  overlayImage: {
    width: 400, // Ancho de la segunda imagen, más pequeña
    height: 300, // Altura de la segunda imagen, más pequeña
    position: 'absolute', // Posicionamiento absoluto para la sobreposició
    top: '-50%',
  },
  header: {
    paddingTop: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#F3F0F0",
  },
  switchContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  switchButton: {
    paddingVertical: 6,
    paddingHorizontal: 15,
  },
  activeButton: {
    backgroundColor: "#b4a2cd",
    borderRadius: 20,
  },
  switchButtonText: {
    color: "#b4a2cd",
  },
  activeButtonText: {
    color: "white",
  },
});
