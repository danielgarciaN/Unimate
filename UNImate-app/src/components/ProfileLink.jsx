import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { ProfileImage } from "./ProfileImage";
import { useAuth } from "../context/auth-ctx";

export default function ProfileLink() {
  const { user } = useAuth();

  return (
    <Link href="/users/profile">
      {user && user.profilePhotoUrl ? (
        <ProfileImage profileImage={user.profilePhotoUrl} />
      ) : (
        <Ionicons name="person-circle" size={40} color="#C4C4C4" />
      )}
    </Link>
  );
}
