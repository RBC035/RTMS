import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
  Pressable,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { IconSymbol } from "../../../components/ui/icon-symbol";
import { routes } from "../../../constants/routes";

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
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />
      <FlatList
        data={routes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Text style={[styles.header, { color: colors.textPrimary }]}>
            Available routes
          </Text>
        }
        renderItem={({ item, index }) => {
          const bgColor = index % 2 === 0 ? colors.cardBase : colors.cardAlt;

          return (
            <Pressable
              onPress={() => router.push(`/route/${item.id}`)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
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
                  <View>
                    <Text
                      style={[styles.routeName, { color: colors.textPrimary }]}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.routeDistance,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.startLocation} → {item.endLocation}
                    </Text>
                    <Text
                      style={[
                        styles.routeDistance,
                        { color: colors.textSecondary },
                      ]}
                    >
                      ⏱ {item.duration} • {item.distance}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.routeStatus,
                    {
                      color:
                        item.status === "Open"
                          ? "#16a34a"
                          : item.status === "Under Maintenance"
                          ? "#f59e0b"
                          : "#dc2626",
                    },
                  ]}
                >
                  {item.status}
                </Text>
              </View>
            </Pressable>
          );
        }}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      />
    </SafeAreaView>
  );
};

export default RouteList;

const styles = StyleSheet.create({
  header: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
    marginTop: 16,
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
  routeInfo: { flexDirection: "row", alignItems: "center" },
  routeName: { fontSize: 18, fontWeight: "500" },
  routeDistance: { fontSize: 13, fontWeight: "400", marginTop: 5 },
  routeStatus: { fontSize: 14, fontWeight: "600" },
});
