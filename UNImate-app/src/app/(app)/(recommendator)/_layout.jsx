import { Stack } from "expo-router";
import { GoBackArrow } from "../../../components/GoBackArrow";

export default function RecommendatorLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="get-recommendations"
        options={{
          title: "Recomendaciones",
          headerLeft: () => <GoBackArrow />,
        }}
      />
      <Stack.Screen
        name="recommendator-form"
        options={{ title: "Formulario", headerLeft: () => <GoBackArrow /> }}
      />
    </Stack>
  );
}
