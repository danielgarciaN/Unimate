import { useLocalSearchParams } from "expo-router";
import DegreesProfile from "../../../../components/Degrees_profile";

export default function DegreeProfilePage() {
  const { degreeId } = useLocalSearchParams();

  return <DegreesProfile id={degreeId} />;
}
