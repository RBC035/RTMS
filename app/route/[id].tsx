import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { routes } from "../../constants/routes";
import { IconSymbol } from "../../components/ui/icon-symbol";

export const options = {
  title: "Route Details",
};

const RouteDetails = () => {
  const { id } = useLocalSearchParams();
  const route = routes.find((r) => r.id === id);
  const colorScheme = useColorScheme();

  const theme = {
    light: {
      background: "#f5f5f5",
      card: "#ffffff",
      textPrimary: "#000",
      textSecondary: "#555",
      statusOpen: "#16a34a",
      statusMaintenance: "#f59e0b",
      statusClosed: "#dc2626",
    },
    dark: {
      background: "#121212",
      card: "#1c1c1e",
      textPrimary: "#fff",
      textSecondary: "#aaa",
      statusOpen: "#4ade80",
      statusMaintenance: "#fbbf24",
      statusClosed: "#f87171",
    },
  };
  const colors = theme[colorScheme || "light"];

  if (!route) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textPrimary }}>Route not found</Text>
      </View>
    );
  }

  Stack.Screen({
    options: {
      title: "Route Details",
      headerStyle: {
        backgroundColor: colorScheme === "dark" ? "#121212" : "#fff",
      },
      headerTintColor: colorScheme === "dark" ? "#fff" : "#000",
    },
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card , marginTop: 50}]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {route.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {route.startLocation} → {route.endLocation}
        </Text>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Distance</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {route.distance}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Duration</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {route.duration}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Mode</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <IconSymbol name={route.icon} size={18} color={colors.textPrimary} />
            <Text style={[styles.value, { color: colors.textPrimary }]}>
              {route.mode.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Traffic</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {route.trafficLevel}
          </Text>
        </View>
      </View>
      
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            marginTop: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          },
        ]}
      >
        <Text style={[styles.label, { color: colors.textSecondary }]}>Status</Text>
        <Text
          style={[
            styles.value,
            {
              color:
                route.status === "Open"
                  ? colors.statusOpen
                  : route.status === "Under Maintenance"
                  ? colors.statusMaintenance
                  : colors.statusClosed,
              fontWeight: "700",
            },
          ]}
        >
          {route.status}
        </Text>
      </View>
    </ScrollView>
  );
};

export default RouteDetails;

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  title: { fontSize: 22, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 6 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  label: { fontSize: 14 },
  value: { fontSize: 15, fontWeight: "500" },
});
