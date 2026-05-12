import { Stack } from "expo-router";
import { GoBackArrow } from "../../../components/GoBackArrow";

export default function ChatLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="chat-grupal"
        options={{
          title: "Chat grupal",
          headerLeft: () => <GoBackArrow />,
        }}
      />
      <Stack.Screen
        name="chat-messages"
        options={{ title: "", headerLeft: () => <GoBackArrow /> }}
      />
      <Stack.Screen
        name="chat-group-members"
        options={{
          title: "Miembros del grupo",
          headerLeft: () => <GoBackArrow />,
        }}
      />
    </Stack>
  );
}
