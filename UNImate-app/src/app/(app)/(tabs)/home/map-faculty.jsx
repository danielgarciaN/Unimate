import { useLocalSearchParams } from "expo-router";
import MapScreen from "../../../../components/MapFaculty";

export default function MapFacultyPage() {
    const { facultyId } = useLocalSearchParams();

    return <MapScreen facultyId={facultyId} />
}