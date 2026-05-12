import { useLocalSearchParams } from "expo-router";
import SaberMasUniversity from "../../../../components/SaberMasUniversity";

export default function UniversityKnowMorePage() {
  const { universityId } = useLocalSearchParams();

  return <SaberMasUniversity id={universityId} />;
}
