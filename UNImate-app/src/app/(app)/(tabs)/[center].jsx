import { Redirect, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { NewPost } from "../../../components/new-post";
import { SearchFriends } from "../../../components/SearchFriends";

export default function CenterTab() {
  const { tab, active } = useLocalSearchParams();

  return tab === "new-post" ? (
    <NewPost></NewPost>
  ) : tab === "add-users" ? (
    <SearchFriends></SearchFriends>
  ) : tab === "create-chat" ? (
    <SearchFriends startChat></SearchFriends>
  ) : tab === "recommendator" ? (
    <>
      {active ? (
        <Redirect
          href={{
            pathname: "/users/profile",
            params: { routeBack: "/recommendator" },
          }}
        />
      ) : (
        <Redirect href={"/recommendator"} />
      )}
    </>
  ) : (
    <View>
      <Text>Center Tab</Text>
      <Text>Params: {JSON.stringify(tab)}</Text>
    </View>
  );
}
