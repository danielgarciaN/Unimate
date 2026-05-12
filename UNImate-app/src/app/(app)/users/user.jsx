import { useLocalSearchParams } from "expo-router";
import { PeopleProfile } from "../../../components/PeopleProfile";
import { useAuth } from "../../../context/auth-ctx";

export default function UserPage() {
  const { userId } = useLocalSearchParams();

  const { user } = useAuth();

  return <PeopleProfile userId={userId} currentUser={user} />;
}
