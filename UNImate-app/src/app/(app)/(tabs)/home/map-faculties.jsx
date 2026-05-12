import { router } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import MapScreen from "../../../../components/MapFaculties";

export default function MapFacultiesPage() {
    const { universityId } = useLocalSearchParams();

    return <MapScreen
        universityId={universityId}
        onPress={(facultyId) => {
            router.push({
                pathname: "/home/faculty-profile",
                params: { facultyId },
            });
        }}
    />
}