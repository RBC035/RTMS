import React from "react";
import { View, Text, StyleSheet, FlatList, useColorScheme } from "react-native";
import {
  IconSymbol,
  type IconSymbolName,
} from "../../components/ui/icon-symbol";

type Route = {
  id: string;
  name: string;
  distance: string;
  icon: IconSymbolName;
};

const routes: Route[] = [
  { id: "1", name: "Route A", distance: "12 km", icon: "car.fill" },
  { id: "2", name: "Route B", distance: "8 km", icon: "figure.walk" },
  { id: "3", name: "Route C", distance: "15 km", icon: "car.fill" },
  { id: "4", name: "Route D", distance: "10 km", icon: "figure.walk" },
  { id: "5", name: "Route E", distance: "20 km", icon: "car.fill" },
];

const RouteList = () => {
  const colorScheme = useColorScheme();

  const theme = {
    light: {
      background: "#f5f5f5",
      cardBase: "#ffffff",
      cardAlt: "#e0f0ff",
      textPrimary: "#000",
      textSecondary: "#555",
      iconColor: "#00bfff",
    },
    dark: {
      background: "#121212",
      cardBase: "#1c1c1e",
      cardAlt: "#2a2a2e",
      textPrimary: "#fff",
      textSecondary: "#aaa",
      iconColor: "#00bfff",
    },
  };

  const colors = theme[colorScheme || "light"];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.textPrimary }]}>
        Available Routes
      </Text>
      <FlatList
        data={routes}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          const bgColor = index % 2 === 0 ? colors.cardBase : colors.cardAlt;
          return (
            <View style={[styles.routeCard, { backgroundColor: bgColor }]}>
              <View style={styles.routeInfo}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    borderWidth: 2,
                    borderColor: colors.iconColor,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 12,
                  }}
                >
                  <IconSymbol
                    name={item.icon}
                    size={24}
                    color={colors.iconColor}
                  />
                </View>
                <Text style={[styles.routeName, { color: colors.textPrimary }]}>
                  {item.name}
                </Text>
              </View>
              <Text
                style={[styles.routeDistance, { color: colors.textSecondary }]}
              >
                {item.distance}
              </Text>
            </View>
          );
        }}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    </View>
  );
};

export default RouteList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
    marginTop: 46,
  },
  routeCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  routeInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  routeName: {
    fontSize: 18,
    fontWeight: "500",
  },
  routeDistance: {
    fontSize: 16,
    fontWeight: "400",
  },
});
