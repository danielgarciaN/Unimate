import { useLocalSearchParams } from "expo-router";
import FacultiesProfile from "../../../../components/Faculties_profile";

export default function FacultyProfilePage() {
  const { facultyId } = useLocalSearchParams();

  return <FacultiesProfile id={facultyId} />;
}
