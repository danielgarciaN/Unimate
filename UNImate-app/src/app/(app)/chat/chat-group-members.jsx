import { useLocalSearchParams } from "expo-router";
import ShowGroupMembers from "../../../components/ShowGroupMembers";

export default function ChatGroupMembers() {
  const { chatId } = useLocalSearchParams();

  return <ShowGroupMembers chatId={chatId} />;
}
