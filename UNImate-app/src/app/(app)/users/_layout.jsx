import { Stack } from "expo-router";
import { GoBackArrow } from "../../../components/GoBackArrow";

export default function UsersLayout() {
  return (
    <Stack>
      <Stack.Screen name="user" options={{ title: "Usuario", headerShown: false, }} />
      <Stack.Screen
        name="profile"
        options={{ title: "Perfil", headerShown: false, }}
      />
      <Stack.Screen
        name="profile-editor"
        options={{ title: "Editar perfil", headerLeft: () => <GoBackArrow />  }}
      />
      <Stack.Screen
        name="education-selector"
        options={{ title: "Tus estudios", headerLeft: () => <GoBackArrow />  }}
      />
    </Stack>
  );
}
