# Docs

Prerequisites: `nodejs` v20.11.1

## Steps

- Siguiendo una combinación de estas dos guías [React Native Firebase](https://rnfirebase.io/) y [How to Build a React Native app and Integrate It with Firebase](https://www.freecodecamp.org/news/react-native-firebase-tutorial/)

Pasos que he seguido para crear el proyecto (NO HACE FALTA HACERLOS, ES SOLO EXPLICACIÓN DE LO QUE HE HECHO):

1.

Crear proyecto en [Firebase Console](https://console.firebase.google.com/u/4/project/unimate-a1c4e/overview)

- gmail: unimateprojectcontact@gmail.com
- password: unimateproject

2.

```
npx create-expo-app UNImate-app

cd UNImate-app
```

3.

```
npm install firebase
```

4.

```
npm install @react-navigation/native && npm install @react-navigation/stack && npx expo install react-native-gesture-handler react-native-reanimated react-native-screens react-native-safe-area-context @react-native-community/masked-view @react-native-async-storage/async-storage
```

5.

```
npm install react-native-keyboard-aware-scroll-view base-64
```

6.

Añadir Firebase config al archivo creado a continuación:

```
mkdir src src/firebase && touch src/firebase/config.js
```

Configuración en Firebase Console > Project Settings

7.

```
mkdir src/screens src/screens/LoginScreen src/screens/RegistrationScreen src/screens/HomeScreen

touch src/screens/index.js src/screens/LoginScreen/LoginScreen.js src/screens/LoginScreen/styles.js src/screens/RegistrationScreen/RegistrationScreen.js src/screens/styles.js src/screens/HomeScreen/HomeScreen.js src/screens/HomeScreen/styles.js
```
