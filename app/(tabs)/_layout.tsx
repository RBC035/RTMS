import { Tabs } from "expo-router";
import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="road/index"
        options={{
          title: "Road",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="car.fill" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarButton: ({ delayLongPress, disabled, ...restProps }) => (
            <Pressable
              onPress={restProps.onPress}
              style={[styles.floatingButtonContainer, restProps.style]}
            >
              <View style={styles.floatingButton}>
                <IconSymbol size={28} name="house.fill" color="white" />
              </View>
            </Pressable>
          ),
        }}
      />

      <Tabs.Screen
        name="route/index"
        options={{
          title: "Routes",
          tabBarIcon: ({ color }) => (
            <IconSymbol
              size={28}
              name="point.topleft.down.curvedto.point.bottomright.up"
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    height: 70,
    borderTopWidth: 0,
    // backgroundColor: "transparent",
    elevation: 0,
  },
  floatingButtonContainer: {
    top: -25,
    justifyContent: "center",
    alignItems: "center",
  },
  floatingButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: Colors.light.tint,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
});
