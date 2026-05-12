import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Animated, TouchableOpacity } from "react-native";
import { ProfileImage } from "./ProfileImage";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PanGestureHandler, State } from "react-native-gesture-handler";

export default function RecommendedUser({ user, onPress }) {
  const [hobbiesList, setHobbiesList] = useState(null);
  const [loading, setLoading] = useState(false);

  const translateX = new Animated.Value(0);

  useEffect(() => {
    const listAux = [];
    for (const hobby of user.preferences.hobbies) {
      if (hobby.selected) {
        listAux.push(hobby.title);
      }
    }
    setHobbiesList(listAux);
  }, [user]);

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = event => {
    if (event.nativeEvent.oldState === State.ACTIVE) {
      const { translationX } = event.nativeEvent;
      if (translationX < -100) {
        onPress();
      } else {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const goProfile = () => {
    router.push({
      pathname: "/users/user",
      params: { userId: user.id },
    });
  };

  return (
    <>
      {hobbiesList && (
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <Animated.View style={[styles.animatedContainer, { transform: [{ translateX }] }]}>
            <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.scrollView}>
              <View style={styles.innerContainer}>
                <ProfileImage profileImage={user["profilePhotoUrl"]} width={250} height={340}/>
                <View style={styles.textContainer}>
                  <Text style={styles.introText}>Hola, soy <Text style={styles.userName}>{user.fullName}</Text></Text>
                  <Text style={styles.descriptionText}>{user.description}</Text>
                  <View style={styles.infoContainer}>
                    <View style={styles.infoRow}>
                      <Ionicons name="location" size={16} color="#8662b9" />
                      <Text style={styles.infoText}>{user.location}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Ionicons name="school" size={16} color="#8662b9" />
                      <Text style={styles.infoText}>{user.degree}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Ionicons name="business" size={16} color="#8662b9" />
                      <Text style={styles.infoText}>{user.university}</Text>
                    </View>
                  </View>
                  <Text style={styles.swipeText}>Desliza a la derecha para más</Text>
                </View>
                <TouchableOpacity
                  style={styles.button}
                  disabled={loading}
                  onPress={goProfile}
                >
                  <Text style={styles.editButtonText}>
                    Visitar Perfil
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        </PanGestureHandler>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  animatedContainer: {
    flex: 1,
    width: '100%',
  },
  innerContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    width: '100%',
    backgroundColor: '#faf4ff',
  },
  profileImage: {
    width: 250,
    height: 400,
    borderRadius: 10,
    marginBottom: 20,
  },
  textContainer: {
    marginTop: "5%",
    alignItems: 'center',
  },
  introText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  userName: {
    color: '#8662b9',
  },
  editButtonText: {
    color: "#ffff"
    
  },
  button: {
    backgroundColor: "#b4a2cd",
    marginTop: 20,
    marginBottom: 80,
    height: 48,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    width: "50%",
    alignSelf: "center",
  },
  descriptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginVertical: 10,
  },
  infoContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 5,
  },
  swipeText: {
    fontSize: 14,
    color: '#999',
    marginTop: 20,
  },
  profileLink: {
    fontSize: 16,
    color: '#8662b9',
    textDecorationLine: 'underline',
    marginTop: 20,
  },
  nextButton: {
    backgroundColor: '#b4a2cd',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 50,
    marginTop: 20,
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
