import { useLocalSearchParams } from "expo-router";
import UniversityProfile from "../../../../components/University_profile";

export default function UniversityProfilePage() {
  const { universityId } = useLocalSearchParams();

  return <UniversityProfile id={universityId} />;
}
