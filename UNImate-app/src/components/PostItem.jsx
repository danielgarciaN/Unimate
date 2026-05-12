import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useAuth } from "../context/auth-ctx";
import { Ionicons } from "@expo/vector-icons";
import { updateDoc, doc, onSnapshot, getDoc } from "firebase/firestore";
import { FIRESTORE_DB } from "../firebase/config";
import { ProfileImage } from "../components/ProfileImage";
import { Link, router } from "expo-router";

const adminEmail = "unimateprojectcontact@gmail.com";

const PostItem = ({ post, onDelete, onHighlight, showComment }) => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [reactionCounts, setReactionCounts] = useState({});
  const [postUser, setPostUser] = useState(null);

  const getCategoryIcon = (category) => {
    if (post.highlighted) {
      return <Ionicons name="star" size={27} style={styles.icon} />;
    }

    switch (category) {
      case "fiestas":
        return <Ionicons name="balloon" size={27} style={styles.icon} />;
      case "consejos":
        return <Ionicons name="bulb" size={27} style={styles.icon} />;
      case "talleres":
        return (
          <Ionicons name="construct" size={27} style={styles.iconTalleres} />
        );
      case "preguntas":
        return <Ionicons name="help-outline" size={27} style={styles.icon} />;
      case "anuncios":
        return <Ionicons name="megaphone" size={27} style={styles.icon} />;
      case "conferencias":
        return <Ionicons name="easel" size={27} style={styles.icon} />;
      case "noticias":
        return <Ionicons name="newspaper" size={27} style={styles.icon} />;
      case "actividades":
        return (
          <Ionicons name="game-controller" size={27} style={styles.icon} />
        );
      default:
        return <Ionicons name="help-circle" size={27} style={styles.icon} />;
    }
  };

  const getCategoryStyles = (category) => {
    let backgroundColor;
    let iconColor = "#ffffff"; // color predeterminado para todos los íconos

    switch (category) {
      case "fiestas":
        backgroundColor = "#BA60DD";
        break;
      case "consejos":
        backgroundColor = "#60DD6D";
        break;
      case "talleres":
        backgroundColor = "#CFBB78";
        break;
      case "preguntas":
        backgroundColor = "#3C29F5";
        break;
      case "anuncios":
        backgroundColor = "#788DCF";
        break;
      case "conferencias":
        backgroundColor = "#CF78A7";
        break;
      case "noticias":
        backgroundColor = "#DD4045";
        break;
      case "actividades":
        backgroundColor = "#70DBD9";
        break;
      default:
        backgroundColor = "#";
        break;
    }

    if (post.highlighted) {
      backgroundColor = "#ffdb58";
    }

    return {
      hexagonInner: { backgroundColor: backgroundColor },
      hexagonAfter: { borderTopColor: backgroundColor },
      icon: { color: iconColor },
    };
  };

  const goComments = () => {
    router.push({
      pathname: "/foro/post-comments",
      params: { postId: post.id, user: user },
    });
  };

  const categoryStyles = getCategoryStyles(post.category);

  useEffect(() => {
    if (!post) return;

    const fetchUser = async () => {
      try {
        const userDoc = await getDoc(doc(FIRESTORE_DB, "users", post.userId));
        if (userDoc.exists()) {
          setPostUser(userDoc.data());
        } else {
          console.error(`User not found for userId: ${post.userId}`);
        }
      } catch (error) {
        alert(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();

    const unsubscribe = onSnapshot(
      doc(FIRESTORE_DB, "posts", post.id),
      (doc) => {
        const postData = doc.data();
        setReactionCounts(
          Object.values(postData?.reactions || {}).reduce(
            (counts, reaction) => {
              counts[reaction] = (counts[reaction] || 0) + 1;
              return counts;
            },
            {}
          )
        );
      }
    );

    return () => unsubscribe();
  }, [post]);

  const handleDelete = () => {
    onDelete(post.id);
  };

  const handleHighlight = () => {
    if (user.email === adminEmail) {
      const isHighlighted = !post.highlighted;
      onHighlight(post.id, isHighlighted);
    } else {
      alert("Solo el administrador puede realizar esta acción");
    }
  };

  const handleReaction = async (reaction) => {
    try {
      const postRef = doc(FIRESTORE_DB, "posts", post.id);
      const postSnapshot = await getDoc(postRef);
      const currentReactions = postSnapshot.data().reactions || {};

      const updatedReactions = {
        ...currentReactions,
        [user.id]: JSON.parse(JSON.stringify(reaction)),
      };

      await updateDoc(postRef, { reactions: updatedReactions });
    } catch (error) {
      console.error("Error al actualizar la reacción:", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.postItem}>
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.profileButton}>
          {postUser && postUser.profilePhotoUrl ? (
            postUser.id === user.id ? ( // Si el usuario del post es el usuario autenticado
              <ProfileImage
                profileImage={postUser.profilePhotoUrl}
                style={styles.profileImage}
              />
            ) : (
              <Link
                href={{
                  pathname: "/users/user",
                  params: { userId: postUser.id },
                }}
              >
                <ProfileImage
                  profileImage={postUser.profilePhotoUrl}
                  style={styles.profileImage}
                />
              </Link>
            )
          ) : (
            <Ionicons
              style={styles.defaultFoto}
              name="person-circle"
              size={50}
              color="#C4C4C4"
            />
          )}
        </TouchableOpacity>
        <View style={styles.usernameCreatedAtContainer}>
          {postUser && <Text style={styles.user}>{postUser.fullName}</Text>}
          <Text style={styles.createdAt}>{post.created_at}</Text>
        </View>
      </View>
      <View style={styles.hexagon}>
        <View style={[styles.hexagonInner, categoryStyles.hexagonInner]} />
        <View style={[styles.hexagonAfter, categoryStyles.hexagonAfter]} />
      </View>
      <View style={[styles.iconContainer, categoryStyles.icon]}>
        {getCategoryIcon(post.category)}
      </View>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.text}>{post.text}</Text>
      <View style={styles.detailsRow}>
        {post.location && (
          <View style={styles.detailContainer}>
            <Ionicons name="location-outline" size={16} color="#4B4B4B" />
            <Text style={styles.detailText}>{post.location}</Text>
          </View>
        )}
        {post.day && (
          <View style={styles.detailContainer}>
            <Ionicons name="calendar-outline" size={16} color="#4B4B4B" />
            <Text style={styles.detailText}>{post.day}</Text>
          </View>
        )}
        {post.hour && (
          <View style={styles.detailContainer}>
            <Ionicons name="time-outline" size={16} color="#4B4B4B" />
            <Text style={styles.detailText}>{post.hour}</Text>
          </View>
        )}
      </View>

      <View style={styles.actionsContainer}>
        <View style={styles.managePostIconsContainer}>
          {(user.email === adminEmail || user.id === post.userId) && (
            <TouchableOpacity onPress={handleDelete} style={styles.trashIcon}>
              <Ionicons name="trash-outline" size={24} color="red" />
            </TouchableOpacity>
          )}

          {user.email === adminEmail && (
            <TouchableOpacity onPress={handleHighlight}>
              <Ionicons
                name={post.highlighted ? "star" : "star-outline"}
                size={24}
                marginRight={10}
                color={post.highlighted ? "yellow" : "gray"}
              />
            </TouchableOpacity>
          )}

          {post.category === "preguntas" && showComment && (
            <View style={styles.commentSection}>
              <TouchableOpacity
                style={styles.commentButton}
                disabled={loading}
                onPress={goComments}
              >
                <Ionicons name="chatbubble-ellipses" size={24} color="black" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.reactionContainer}>
          {["❤️", "😂", "😮", "😢", "😡"].map((reactionEmoticon) => (
            <TouchableOpacity
              key={reactionEmoticon}
              onPress={() => handleReaction(reactionEmoticon)}
            >
              <Text style={styles.reaction}>
                {reactionEmoticon} {reactionCounts[reactionEmoticon] || 0}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  postItem: {
    backgroundColor: "white", // Cambia a fondo blanco
    marginVertical: 8, // Añade un margen vertical para separar los posts
    marginHorizontal: 16, // Añade un margen horizontal para alinear con el diseño general
    borderRadius: 20, // Bordes redondeados como en la imagen
    padding: 25, // Añade padding para el espacio interno del post
    shadowColor: "#000", // Agrega sombra para profundidad
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1, // Opacidad de la sombra
    shadowRadius: 4, // Radio de la sombra
    elevation: 3, // Elevación para Android
  },
  username: {
    fontSize: 16, // Aumenta el tamaño de la fuente
    color: "#000", // Cambia el color del texto para coincidir con el diseño "#4B4B4B"
  },
  user: {
    fontSize: 15, // Aumenta el tamaño de la fuente
    fontWeight: "bold",
    color: "#000", // Cambia el color del texto para coincidir con el diseño
    top: "-3%",
  },
  usernameCreatedAtContainer: {
    flex: 1, // Toma el espacio restante en el contenedor después del botón de perfil
    flexDirection: "column", // Alinea los elementos verticalmente en una columna
    justifyContent: "center", // Centra los elementos verticalmente
    paddingLeft: 10, // Añade espacio entre el botón de perfil y el texto
  },
  category: {
    fontSize: 14, // Aumenta el tamaño de la fuente si es necesario
    color: "#6C6C6C", // Ajusta el color del texto de categoría
    marginBottom: 8, // Ajusta el margen debajo de la categoría
  },
  title: {
    fontSize: 15, // Ajusta el tamaño de la fuente del título
    fontWeight: "bold",
    color: "#4B4B4B", // Ajusta el color del título
    marginBottom: 4, // Espacio debajo del título
  },
  text: {
    fontSize: 15, // Ajusta el tamaño de la fuente del contenido
    color: "#4B4B4B", // Ajusta el color del texto
    marginBottom: 12, // Espacio debajo del texto principal
  },
  iconContainer: {
    flexDirection: "row",
    justifyContent: "flex-start", // Cambia la justificación para alinear los íconos a la izquierda
    marginTop: "6%", // Espacio entre el texto y los íconos
    position: "absolute", // Posiciona el contenedor del icono absolutamente
    top: Platform.OS === "ios" ? "-9%" : "-7%", // Ajusta la distancia desde la parte superior del contenedor
    right: Platform.OS === "ios" ? "22%" : "21%", // Ajusta la distancia desde la derecha del contenedor
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "flex-start", // Asegúrate de que hay espacio entre los dos contenedores
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EAEAEA",
    marginTop: 10,
  },
  reactionIconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end", // Alinear los íconos de reacción a la izquierda
  },
  managePostIconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start", // Distribuye los elementos de manera uniforme
    flex: 1, // Ocupa todo el espacio disponible
  },
  reactionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  reaction: {
    marginRight: 10,
  },
  trashIcon: {
    marginRight: 10, // O el espacio que desees.
  },
  profileImage: {
    width: 25, // Ancho de la imagen de perfil
    height: 25, // Altura de la imagen de perfil
    borderRadius: 25, // Bordes redondeados para la imagen de perfil
  },
  defaultFoto: {
    left: "-20%",
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "flex-start", // O 'space-between' si quieres que se distribuyan equitativamente.
    alignItems: "center",
    marginTop: 4, // O el margen que requieras.
  },
  detailContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8, // O el espacio que quieras entre los elementos.
  },
  detailText: {
    marginLeft: 4, // Para el espacio entre el icono y el texto.
    // Aquí más estilos para el texto si es necesario.
  },
  hexagon: {
    marginBottom: -30,
  },
  hexagonInner: {
    width: 80,
    height: 28,
    left: "70%",
    bottom: "305%",
    backgroundColor: "red",
  },
  hexagonAfter: {
    position: "absolute",
    left: "70%",
    bottom: "234%",
    width: 0,
    height: 0,
    borderStyle: "solid",
    borderLeftWidth: 40, // la mitad del ancho de tu hexágono
    borderLeftColor: "transparent",
    borderRightWidth: 40, // la mitad del ancho de tu hexágono
    borderRightColor: "transparent",
    borderTopWidth: 20, // altura de la "esquina" del hexágono
    borderTopColor: "red", // debe ser el mismo color que el de tu hexágono
  },
  icon: {
    color: "#FFFFFF",
  },
  iconTalleres: {
    color: "#FFFFFF",
    marginTop: "17%",
  },
  profileButton: {
    width: "15%",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10, // Añade un margen si es necesario
  },
  createdAt: {
    fontSize: 12,
    color: "#4B4B4B",
    marginTop: 4, // Espacio adicional entre el nombre del usuario y la fecha
  },
  commentSection: {
    flexDirection: "row", // Alinea los elementos en fila
    alignItems: "center", // Centra los elementos verticalmente
    justifyContent: "center",
  },
  commentButton: {
    marginRight: 10,
  },
  commentText: {
    marginLeft: 5, // Añade espacio entre el ícono y el texto
    color: "#000", // Asegúrate de que el color del texto sea legible
    fontSize: 16, // Ajusta el tamaño del texto si es necesario
  },
});

export default PostItem;