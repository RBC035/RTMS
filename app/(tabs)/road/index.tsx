import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
  Pressable,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { IconSymbol } from "../../../components/ui/icon-symbol";
import { useRouter } from "expo-router";
import { RoadItem, fetchRoadsFromFirebase } from "../../../constants/roads";

export default function RoadList() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [roads, setRoads] = useState<RoadItem[]>([]);
  const [loading, setLoading] = useState(true);

  const colors =
    colorScheme === "dark"
      ? {
          background: "#121212",
          card: "#1c1c1e",
          textPrimary: "#fff",
          textSecondary: "#aaa",
          iconDefault: "#38bdf8",
        }
      : {
          background: "#f0f2f5",
          card: "#fff",
          textPrimary: "#000",
          textSecondary: "#555",
          iconDefault: "#00bfff",
        };

  useEffect(() => {
    const unsubscribe = fetchRoadsFromFirebase((data) => {
      setRoads(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getRoadQualityIcon = (quality: RoadItem["roadQuality"]) => {
    switch (quality) {
      case "Smooth":
        return "road.smooth";
      case "Moderate":
        return "road.moderate";
      case "Rough":
        return "road.rough";
      default:
        return "road.smooth";
    }
  };

  const getRoadQualityColor = (quality: RoadItem["roadQuality"]) => {
    switch (quality) {
      case "Smooth":
        return "#16a34a";
      case "Moderate":
        return "#f59e0b";
      case "Rough":
        return "#dc2626";
      default:
        return colors.iconDefault;
    }
  };

  const getTrafficIcon = (level: RoadItem["trafficLevel"]) => {
    switch (level) {
      case "Light":
        return "traffic.light";
      case "Moderate":
        return "traffic.moderate";
      case "Heavy":
        return "traffic.heavy";
      default:
        return "traffic.light";
    }
  };

  const getTrafficColor = (level: RoadItem["trafficLevel"]) => {
    switch (level) {
      case "Light":
        return "#16a34a";
      case "Moderate":
        return "#f59e0b";
      case "Heavy":
        return "#dc2626";
      default:
        return colors.iconDefault;
    }
  };

  const renderItem = ({ item }: { item: RoadItem }) => (
    <Pressable
      onPress={() => router.push(`/road/${item.id}`)}
      style={({ pressed }) => [
        styles.roadCard,
        { backgroundColor: colors.card, opacity: pressed ? 0.95 : 1 },
      ]}
      android_ripple={{ color: "#00000010" }}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.iconDefault + "22" },
        ]}
      >
        <IconSymbol name={item.icon as any} size={26} color={colors.iconDefault} />
      </View>

      <View style={styles.roadInfo}>
        <View style={styles.topRow}>
          <Text style={[styles.roadName, { color: colors.textPrimary }]}>
            {item.name}
          </Text>
          <Text style={[styles.distance, { color: colors.textSecondary }]}>
            {item.distance} km
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.infoItem}>
            <IconSymbol
              name={getRoadQualityIcon(item.roadQuality)}
              size={18}
              color={getRoadQualityColor(item.roadQuality)}
            />
            <Text style={[styles.roadDetail, { color: colors.textSecondary }]}>
              {item.roadQuality}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <IconSymbol
              name={getTrafficIcon(item.trafficLevel)}
              size={18}
              color={getTrafficColor(item.trafficLevel)}
            />
            <Text style={[styles.roadDetail, { color: colors.textSecondary }]}>
              {item.trafficLevel}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
      />

      <FlatList
        data={roads}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <Text style={[styles.header, { color: colors.textPrimary }]}>
            Road List
          </Text>
        }
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color={colors.iconDefault} />
          ) : (
            <Text style={{ color: colors.textSecondary, textAlign: "center" }}>
              No roads available
            </Text>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
    marginTop: 16,
  },
  roadCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  roadInfo: { flex: 1 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  bottomRow: { flexDirection: "row", justifyContent: "space-between" },
  roadName: { fontSize: 18, fontWeight: "600" },
  distance: { fontSize: 15, fontWeight: "500" },
  roadDetail: { fontSize: 14 },
  infoItem: { flexDirection: "row", alignItems: "center", gap: 4 },
});
