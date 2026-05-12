import { Stack } from "expo-router";
import { GoBackArrow } from "../../../components/GoBackArrow";

export default function ForoLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="post-comments"
        options={{
          title: "Comentarios",
          headerLeft: () => <GoBackArrow />,
        }}
      />
    </Stack>
  );
}
