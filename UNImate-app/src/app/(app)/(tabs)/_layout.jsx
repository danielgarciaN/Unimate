import { useState } from "react";
import { Tabs } from "expo-router";
import { useNavigationState } from "@react-navigation/native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { StyleSheet, View } from "react-native";
import { GoBackArrow } from "../../../components/GoBackArrow";
import { useAuth } from "../../../context/auth-ctx";

function TabBarIcon(props) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

function CenterTabBarIcon(props) {
  const { iconName, backgroundColor } = props;

  const centerIconContainerStyle = [
    styles.centerTabIconContainer,
    { backgroundColor: backgroundColor },
  ];

  return (
    <View style={centerIconContainerStyle}>
      <FontAwesome size={34} color="white" name={iconName} />
    </View>
  );
}

export default function TabLayout() {
  const { user } = useAuth();

  const [centerTabIcon, setCenterTabIcon] = useState("search");
  const [centerTabName, setCenterTabName] = useState("search-home");

  const getCenterTabIcon = () => {
    const index = useNavigationState((state) => state.index);

    switch (index) {
      case 0:
      case 1:
        setCenterTabIcon("search");
        setCenterTabName("add-users");
        return centerTabIcon;
      case 2:
        setCenterTabIcon("plus");
        setCenterTabName("new-post");
        return centerTabIcon;
      case 3:
        return centerTabIcon;
      case 4:
        setCenterTabIcon("envelope");
        setCenterTabName("create-chat");
        return centerTabIcon;
      case 5:
        setCenterTabIcon("user");
        setCenterTabName("recommendator");
        return centerTabIcon;
    }
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#9074B8", // Color lila para el ícono activo
        tabBarInactiveTintColor: "gray", // Puedes poner aquí el color para los íconos inactivos
        tabBarShowLabel: false,
        tabBarStyle: { ...styles.tabBar },
      }}
    >
      <Tabs.Screen
        // Name of the route to hide.
        name="index"
        options={{
          // This tab will no longer show up in the tab bar.
          href: null,
        }}
      />
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="foro"
        options={{
          title: "Foro",
          tabBarIcon: ({ color }) => <TabBarIcon name="group" color={color} />,
        }}
      />
      <Tabs.Screen
        name="[center]"
        options={{
          title:
            centerTabName === "new-post"
              ? "Publicar"
              : centerTabName === "add-users"
              ? "Añadir amigos"
              : centerTabName === "create-chat"
              ? "Crear chat"
              : "",
          href: {
            pathname: "/[center]",
            params: {
              tab: centerTabName,
              active:
                centerTabName !== "recommendator"
                  ? true
                  : user.recommendatorForm,
            },
          },
          tabBarIcon: () => (
            <CenterTabBarIcon
              iconName={getCenterTabIcon()}
              backgroundColor={
                centerTabName !== "recommendator"
                  ? "#9074B8"
                  : user.recommendatorForm
                  ? "#9074B8"
                  : "gray"
              }
            />
          ),
          headerLeft: () => (
            <View style={styles.goBackArrow}>
              <GoBackArrow />
            </View>
          ),
          headerShown: false,
          tabBarStyle: { display: "none" },
        }}
      />

      <Tabs.Screen
        name="chat"
        options={{
          title: "Chat",
          tabBarIcon: ({ color }) => (
            <TabBarIcon name="comments" color={color} />
          ),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="recommendator"
        options={{
          title: "Recomendador",
          tabBarIcon: ({ color }) => (
            <TabBarIcon name="search-plus" color={color} />
          ),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}

const tabBarItemSize = 70; // Diámetro del botón central

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#383638",
    borderTopColor: "transparent",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  centerTabIconContainer: {
    width: tabBarItemSize,
    height: tabBarItemSize,
    position: "absolute", // Ensures that the component is positioned over the others
    top: -35, // Half of the height to ensure it's centered on the bottom edge
    alignSelf: "center", // Centers itself in the available space
    width: 70,
    height: 70,
    borderRadius: 35,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 5,
    elevation: 5,
  },
  cutout: {
    position: "absolute", // Position over the tabBar
    alignSelf: "center", // Center in the tab bar
    top: "100%", // Position at the bottom of the tab bar
    width: 70, // Match the width of the center icon container
    height: 35, // Half the height since it's a semi-circle
    backgroundColor: "#636363", // Match the color of the tab bar
    borderRadius: 35, // Round the corners
  },
  goBackArrow: {
    marginLeft: 15,
  },
});
