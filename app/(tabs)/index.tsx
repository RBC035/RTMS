import React, { useEffect, useRef, useState, useMemo } from 'react';
import { StyleSheet, View, Text, Animated, useColorScheme, ScrollView, Button, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { coordsMap, fetchRoadsFromFirebase, RoadItem } from '../../constants/roads';
import { buildRoutesFromFirebaseData, Stand, standKeyMap, Route, calculateRoadScore, getNumericIRI, getNumericTraffic } from '../../constants/newRoutes';

type GraphNode = {
  [standKey: string]: { road: RoadItem; neighborKey: string; weight: number }[];
};

const allStandNames = Object.values(coordsMap).flatMap(entry => [entry.startName, entry.endName]);
const uniqueStandNames = Array.from(new Set(allStandNames)).sort();
const stands: Stand[] = ["Darajani", "Kijangwani", "Bakhresa", "Saateni"];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const roadAnim = useRef(new Animated.Value(0)).current;
  const routeAnim = useRef(new Animated.Value(0)).current;
  const [road, setRoad] = useState(0);
  const [route, setRoute] = useState(0);
  const [stand] = useState(uniqueStandNames.length);
  const [roadsList, setRoadsList] = useState<RoadItem[]>([]);
  const [from, setFrom] = useState<Stand>("Darajani");
  const [to, setTo] = useState<Stand>("Kijangwani");
  const [bestRoute, setBestRoute] = useState<Route | null>(null);
  const [otherRoutes, setOtherRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [finding, setFinding] = useState(false);

  useEffect(() => {
    const unsubscribe = fetchRoadsFromFirebase((roads) => {
      const mappedRoads = roads.map(r => {
        const mapEntry = coordsMap[r.id];
        return {
          ...r,
          startStandKey: mapEntry?.startName || r.id,
          endStandKey: mapEntry?.endName || r.id,
        };
      }).filter(r => r.startStandKey && r.endStandKey);

      setRoadsList(mappedRoads);
      setLoading(false);
      animateValue(roadAnim, mappedRoads.length, setRoad);
      animateValue(routeAnim, mappedRoads.length > 0 ? mappedRoads.length : 5, setRoute);
    });

    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const animateValue = (animRef: Animated.Value, toValue: number, setFunc: (v: number) => void) => {
    Animated.timing(animRef, { toValue, duration: 1000, useNativeDriver: false }).start();
    const listener = animRef.addListener(({ value }) => setFunc(Math.floor(value)));
    return () => animRef.removeListener(listener);
  };

  const scoreRoad = (r: RoadItem): number => {
    if (r.status === 'Closed') return Infinity;
    const iriScore = r.roadQuality === 'Smooth' ? 1 : r.roadQuality === 'Moderate' ? 5 : 10;
    const trafficScore = r.trafficLevel === 'Light' ? 1 : r.trafficLevel === 'Moderate' ? 5 : 10;
    const distance = parseFloat(r.distance as string) || 1;
    return distance + (iriScore * 10) + (trafficScore * 10);
  };

  const graph: GraphNode = useMemo(() => {
    const newGraph: GraphNode = {};
    roadsList.forEach(r => {
      const startKey = r.startStandKey;
      const endKey = r.endStandKey;
      if (!startKey || !endKey || startKey === endKey) return;
      if (!newGraph[startKey]) newGraph[startKey] = [];
      if (!newGraph[endKey]) newGraph[endKey] = [];
      const weight = scoreRoad(r);
      newGraph[startKey].push({ road: r, neighborKey: endKey, weight });
      newGraph[endKey].push({ road: r, neighborKey: startKey, weight });
    });
    return newGraph;
  }, [roadsList]);

  const handleFindRoute = () => {
    setFinding(true);
    setTimeout(() => {
      const key = `${standKeyMap[from]}-${standKeyMap[to]}`;
      const allRoutes = buildRoutesFromFirebaseData(roadsList, key);

      if (!allRoutes.length) {
        setBestRoute(null);
        setOtherRoutes([]);
        setFinding(false);
        return;
      }

      const best = allRoutes.reduce((bestSoFar, current) => {
        const currentScore = current.roads.reduce((sum, road) => sum + calculateRoadScore(road), 0);
        const bestScore = bestSoFar.roads.reduce((sum, road) => sum + calculateRoadScore(road), 0);
        return currentScore < bestScore ? current : bestSoFar;
      }, allRoutes[0]);

      setBestRoute(best);
      setOtherRoutes(allRoutes.filter(r => r !== best));
      setFinding(false);
    }, 300);
  };

  const getColorForIRI = (quality: string) => {
    if (quality === "Smooth") return "#16a34a";
    if (quality === "Moderate") return "#f59e0b";
    return "#dc2626";
  };

  const getColorForTraffic = (level: string) => {
    if (level === "Light") return "#16a34a";
    if (level === "Moderate") return "#f59e0b";
    return "#dc2626";
  };

  const renderRoute = (route: Route, alternateBg?: boolean, key?: number) => {
    const totalDistance = route.roads.reduce((sum, r) => sum + parseFloat(r.distance.toString() || "0"), 0);
    const avgIRI = (route.roads.reduce((sum, r) => sum + getNumericIRI(r.roadQuality), 0) / route.roads.length).toFixed(2);
    const avgTraffic = (route.roads.reduce((sum, r) => sum + getNumericTraffic(r.trafficLevel), 0) / route.roads.length).toFixed(2);

    return (
      <View key={key} style={[styles.routeCard, { backgroundColor: alternateBg ? theme.cardAlt : theme.cardBackground }]}>
        <Text style={[styles.routeName, { color: theme.textPrimary }]}>{route.name}</Text>
        <View style={styles.routeSummaryRow}>
          <Text style={[styles.routeSummaryText, { color: theme.textPrimary }]}>{totalDistance} km</Text>
          <Text style={[styles.routeSummaryText, { color: theme.textPrimary }]}>AVG IRI : {avgIRI}</Text>
          <Text style={[styles.routeSummaryText, { color: theme.textPrimary }]}>AVG Traffic : {avgTraffic}</Text>
        </View>
        <Text style={[styles.routePath, { color: theme.textPrimary }]}>
          {route.roads.map((r, i) => r.name + (i < route.roads.length - 1 ? " → " : ""))}
        </Text>
        {route.roads.map((r, i) => (
          <View key={i} style={styles.roadItem}>
            <Text style={{ color: theme.textPrimary, fontWeight: "500" }}>{r.name}</Text>
            <Text style={{ color: theme.textPrimary, marginLeft: 12 }}>
              Distance: {r.distance} km | IRI: <Text style={{ color: getColorForIRI(r.roadQuality) }}>{r.roadQuality}</Text> | Traffic: <Text style={{ color: getColorForTraffic(r.trafficLevel) }}>{r.trafficLevel}</Text>
            </Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar translucent backgroundColor="transparent" barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* --- Stats Card --- */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
          <View style={styles.ringWrapper}>
            <View style={[styles.simplifiedRing, { borderColor: theme.ringBase }]}>
              <View style={[styles.ringOverlay, { borderTopColor: theme.ringProgress, borderRightColor: theme.ringProgress, transform: [{ rotate: '115deg' }] }]} />
              <View style={styles.centerTextContainer}>
                <Text style={[styles.centerValue, { color: theme.textPrimary }]}>{road}</Text>
                <Text style={[styles.centerSubText, { color: theme.textSecondary }]}>Roads</Text>
              </View>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.textPrimary, borderTopColor: theme.borderTop }]}>Road Traffic Management</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Roads</Text>
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>🛣️ {road}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Routes</Text>
              <Text style={[styles.statValue, { color: theme.textPrimary }]}>🗺️ {route}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Stands</Text>
              <Text style={[styles.statValue, { color: theme.primaryBlue }]}>🚌 4</Text>
            </View>
          </View>
        </View>

        {/* --- Find Best Path Section --- */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Find Best Path</Text>
        <Text style={{ color: theme.textPrimary, marginTop: 8 }}>From:</Text>
        <Picker selectedValue={from} onValueChange={setFrom} style={{ color: theme.textPrimary }}>
          {stands.map(s => <Picker.Item key={s} label={s} value={s} />)}
        </Picker>

        <Text style={{ color: theme.textPrimary, marginTop: 8 }}>To:</Text>
        <Picker selectedValue={to} onValueChange={setTo} style={{ color: theme.textPrimary }}>
          {stands.map(s => <Picker.Item key={s} label={s} value={s} />)}
        </Picker>

        <Button title="Find Best Route" onPress={handleFindRoute} disabled={finding} color={theme.primaryBlue} />
        {finding && <ActivityIndicator style={{ marginTop: 10 }} color={theme.primaryBlue} />}

        {bestRoute && (
          <View style={{ marginTop: 16, marginBottom: 112 }}>
            <Text style={[styles.sectionTitle, { color: theme.primaryBlue }]}> Best Route</Text>
            {renderRoute(bestRoute, false, 0)}
            {otherRoutes.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: 20 }]}>Other Routes</Text>
                {otherRoutes.map((route, idx) => renderRoute(route, idx % 2 === 0, idx + 1))}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const colors = {
  light: {
    background: '#f5f5f5',
    cardBackground: '#fff',
    cardAlt: '#e8f4ff',
    textPrimary: '#000',
    textSecondary: '#555',
    ringBase: '#e5e7eb',
    ringProgress: '#00bfff',
    primaryBlue: '#00bfff',
    borderTop: '#ccc',
    accent: '#0ea5e9',
  },
  dark: {
    background: '#121212',
    cardBackground: '#1c1c1e',
    cardAlt: '#2a2a2e',
    textPrimary: '#fff',
    textSecondary: '#aaa',
    ringBase: '#333',
    ringProgress: '#00bfff',
    primaryBlue: '#00bfff',
    borderTop: '#555',
    accent: '#0ea5e9',
  },
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { width: '100%', maxWidth: 360, padding: 24, borderRadius: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 4, marginBottom: 16 },
  ringWrapper: { marginBottom: 24, alignItems: 'center', justifyContent: 'center' },
  simplifiedRing: { width: 200, height: 200, borderRadius: 100, borderWidth: 15, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  ringOverlay: { position: 'absolute', top: -15, left: -15, width: 200, height: 200, borderRadius: 100, borderWidth: 15, borderColor: 'transparent' },
  centerTextContainer: { alignItems: 'center', justifyContent: 'center' },
  centerValue: { fontSize: 48, fontWeight: '800' },
  centerSubText: { fontSize: 18, fontWeight: '500' },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginVertical: 12, textAlign: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 14, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: 'bold' },
  routeCard: { borderRadius: 12, padding: 14, marginBottom: 14, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 2 },
  routeName: { fontSize: 16, fontWeight: "600" },
  routeSummaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  routeSummaryText: { fontSize: 13, fontWeight: '400' },
  routePath: { fontSize: 14, fontStyle: "italic", marginBottom: 8 },
  roadItem: { marginBottom: 4 },
});
