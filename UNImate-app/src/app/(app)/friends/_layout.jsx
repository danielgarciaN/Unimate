import { Stack } from "expo-router";
import { GoBackArrow } from "../../../components/GoBackArrow";

export default function FriendsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="friends-list"
        options={{
          title: "Lista de amigos",
          headerLeft: () => <GoBackArrow />,
        }}
      />
      <Stack.Screen
        name="friends-requests"
        options={{
          title: "Solicitudes de amistad",
          headerLeft: () => <GoBackArrow />,
        }}
      />
    </Stack>
  );
}
