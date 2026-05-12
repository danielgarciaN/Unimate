import { router } from "expo-router";
import MapScreen from "../../../../components/MapListUniversity";

export default function MapListUniversityPage() {
    return <MapScreen
        onPress={(universityId) => {
            router.push({
                pathname: "/home/university-profile",
                params: { universityId },
            });
        }}
    />
}
    