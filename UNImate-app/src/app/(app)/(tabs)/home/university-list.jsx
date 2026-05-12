import { router } from "expo-router";
import SearchBar from "../../../../components/searchBar";

export default function UniversityList() {
  return (
    <SearchBar
      onPress={(universityId) => {
        router.push({
          pathname: "/home/university-profile",
          params: { universityId },
        });
      }}
    />
  );
}