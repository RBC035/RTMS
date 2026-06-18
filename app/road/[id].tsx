import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { IconSymbol } from "../../components/ui/icon-symbol";
import { useLocalSearchParams, Stack } from "expo-router";
import MapView, { Marker, Polyline } from "react-native-maps";
import {
  RoadItem,
  fetchRoadsFromFirebase,
  coordsMap,
} from "../../constants/roads";

export const options = {
  title: "Road Details",
};

export default function RoadDetails() {
  const params = useLocalSearchParams() as { id?: string };
  const id = params?.id ?? "";

  const colorScheme = useColorScheme();
  const colors =
    colorScheme === "dark"
      ? {
          background: "#121212",
          card: "#1c1c1e",
          textPrimary: "#fff",
          textSecondary: "#aaa",
          statusGood: "#4ade80",
          statusModerate: "#fbbf24",
          statusBad: "#f87171",
        }
      : {
          background: "#f0f2f5",
          card: "#fff",
          textPrimary: "#000",
          textSecondary: "#555",
          statusGood: "#16a34a",
          statusModerate: "#f59e0b",
          statusBad: "#dc2626",
        };

  const [item, setItem] = useState<RoadItem | null>(null);
  const [loading, setLoading] = useState(true);

  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    const unsubscribe = fetchRoadsFromFirebase((data) => {
      const road = data.find((r) => r.id === id) ?? null;
      setItem(road);
      setLoading(false);

      if (road && mapRef.current) {
        mapRef.current.fitToCoordinates([road.startCoords, road.endCoords], {
          edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
          animated: true,
        });
      }
    });
    return () => unsubscribe();
  }, [id]);

  Stack.Screen({
    options: {
      title: "Road Details",
      headerStyle: {
        backgroundColor: colorScheme === "dark" ? "#121212" : "#fff",
      },
      headerTintColor: colorScheme === "dark" ? "#fff" : "#000",
    },
  });

  const statusColor = (q: string) =>
    q === "Smooth" || q === "Light"
      ? colors.statusGood
      : q === "Moderate"
      ? colors.statusModerate
      : colors.statusBad;

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.statusGood} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textPrimary }}>Road not found</Text>
      </View>
    );
  }

  const startName = coordsMap[item.id]?.startName || "Start Point";
  const endName = coordsMap[item.id]?.endName || "End Point";

  function getDistanceInKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // 
    return d.toFixed(2);
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.top}>
          <View style={[styles.iconBig, { backgroundColor: "#00000006" }]}>
            <IconSymbol
              name={item.icon as any}
              size={48}
              color={colors.textPrimary}
            />
          </View>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {item.name}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {item.distance}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 14,
            alignItems: "center",
            marginBottom: 19,
            padding: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Road condition (IRI)
            </Text>
            <View style={styles.row}>
              <IconSymbol
                name={
                  item.roadQuality === "Smooth"
                    ? "road.smooth"
                    : item.roadQuality === "Moderate"
                    ? "road.moderate"
                    : ("road.rough" as any)
                }
                size={22}
                color={statusColor(item.roadQuality)}
              />
              <Text
                style={[
                  styles.sectionText,
                  { color: colors.textSecondary, marginLeft: 8 },
                ]}
              >
                {item.roadQuality}
              </Text>
            </View>
          </View>

          <View style={{ flexShrink: 1, alignItems: "flex-end" }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Traffic
            </Text>
            <View style={styles.row}>
              <IconSymbol
                name={
                  item.trafficLevel === "Light"
                    ? "traffic.light"
                    : item.trafficLevel === "Moderate"
                    ? "traffic.moderate"
                    : ("traffic.heavy" as any)
                }
                size={22}
                color={statusColor(item.trafficLevel)}
              />
              <Text
                style={[
                  styles.sectionText,
                  { color: colors.textSecondary, marginLeft: 8 },
                ]}
              >
                {item.trafficLevel}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          padding: 16,
          marginHorizontal: 16,
          marginTop: 12,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 8,
          elevation: 3,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Road status
        </Text>
        <View style={[styles.row]}>
          <IconSymbol
            name={item.status === "Open" ? "road.open" : ("road.closed" as any)}
            size={22}
            color={
              item.status === "Open" ? colors.statusGood : colors.statusBad
            }
          />
          <Text
            style={[
              styles.sectionText,
              {
                color:
                  item.status === "Open" ? colors.statusGood : colors.statusBad,
                marginLeft: 8,
                fontWeight: "600",
              },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          padding: 16,
          marginHorizontal: 16,
          marginTop: 12,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Distance between points
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
          {getDistanceInKm(
            item.startCoords.latitude,
            item.startCoords.longitude,
            item.endCoords.latitude,
            item.endCoords.longitude
          )}{" "}
          km
        </Text>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          initialRegion={{
            latitude: (item.startCoords.latitude + item.endCoords.latitude) / 2,
            longitude:
              (item.startCoords.longitude + item.endCoords.longitude) / 2,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
        >
          <Marker
            coordinate={item.startCoords}
            title={startName}
            pinColor="green"
          />
          <Marker coordinate={item.endCoords} title={endName} pinColor="red" />
          <Polyline
            coordinates={[item.startCoords, item.endCoords]}
            strokeColor="#2563eb"
            strokeWidth={3}
          />
        </MapView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    marginTop: 50,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#cdc",
    borderStyle: "dotted",
  },
  iconBig: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 20, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 4 },
  section: { marginTop: 14 },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  sectionText: { fontSize: 14 },
  row: { flexDirection: "row", alignItems: "center" },
  mapContainer: {
    height: 380,
    borderRadius: 12,
    overflow: "hidden",
    marginHorizontal: 16,
    marginBottom: 20,
    marginTop: 10,
  },
});
