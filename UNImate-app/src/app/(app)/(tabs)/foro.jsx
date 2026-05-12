import React, { useState } from "react";
import {
  View,
  TextInput,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FeedComponent from "../../../components/feed";
import ProfileLink from "../../../components/ProfileLink";
import { useAuth } from "../../../context/auth-ctx";

export default function ForoTabScreen() {
  const { user } = useAuth();

  const categories = [
    "Todas",
    "Destacadas",
    "Fiestas",
    "Consejos",
    "Talleres",
    "Preguntas",
    "Anuncios",
    "Conferencias",
    "Noticias",
    "Actividades"
  ];

  const [selectedCategory, setSelectedCategory] = useState(null);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchSection}>
          <Ionicons name="search" size={20} color="#C4C4C4" />
          <TextInput
            placeholder="Buscar..."
            style={styles.searchInput}
            placeholderTextColor="#C4C4C4"
          />
        </View>
        <ProfileLink style={styles.profileButton} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tagsScrollView}
      >
        {categories.map((tag, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.tag,
              selectedCategory === (tag === "Todas" ? null : tag.toLowerCase()) ? { backgroundColor: "#b4a2cd", borderColor: "#C4C4C4", } : {}
            ]}
            onPress={() => setSelectedCategory(tag === "Todas" ? null : tag.toLowerCase())}
          >
            <Text style={[
              styles.tagText,
              selectedCategory === (tag === "Todas" ? null : tag.toLowerCase()) ? { color: "white" } : {}
            ]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.feedContainer}>
        <FeedComponent userId={user.id} category={selectedCategory} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    marginLeft: 5,
    marginRight: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  searchSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    paddingHorizontal: 10,
    flex: 1,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 17,
    color: "#000",
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
    height: 35,
  },
  profileButton: {
    marginLeft: 5,
    // Puedes aumentar el tamaño del icono ajustando el padding si es necesario.
  },
  profileImage: {
    width: 10,
    height: 10,
    borderRadius: 20,
    resizeMode: "cover",
  },

  tagsScrollView: {
    marginVertical: 10,
    paddingLeft: 10,
    // Asegúrate de que la ScrollView tenga suficiente espacio vertical si aumentas la altura de los tags.
  },
  tag: {
    backgroundColor: "#EFF0F6",
    borderRadius: 18,
    paddingHorizontal: 16, // Aumenta para más espacio horizontal
    paddingVertical: 10, // Aumenta para más espacio vertical
    marginRight: 8,
    justifyContent: "center",
    height: 40, // Aumenta para más altura
    // Asegúrate de que la altura sea suficiente si aumentas el paddingVertical.
  },
  tagText: {
    color: "#3C3C43", // Color predeterminado
    fontSize: 15,
    fontWeight: "500",
  },
  feedContainer: {
    backgroundColor: "#faf4ff",
    paddingTop: 10,
    flex: 1000,
    marginBottom: '20%',
  },
});
