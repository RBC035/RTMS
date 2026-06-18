import React, { useEffect, useRef, useState, useMemo } from 'react';
import { StyleSheet, View, Text, Animated, useColorScheme, Button, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { coordsMap, fetchRoadsFromFirebase, RoadItem, roadNameMap } from '../../constants/roads';

type GraphNode = {
  [standKey: string]: { road: RoadItem; neighborKey: string; weight: number }[];
};

// Define the unique stand names used as graph nodes
const allStandNames = Object.values(coordsMap).flatMap(entry => [entry.startName, entry.endName]);
const uniqueStandNames = Array.from(new Set(allStandNames)).sort();

export default function HomeScreen() {
  const colorScheme = useColorScheme();

  const colors = {
    light: { background: '#f5f5f5', cardBackground: '#fff', textPrimary: '#000', textSecondary: '#555', ringBase: '#e5e7eb', ringProgress: '#00bfff', primaryBlue: '#00bfff', borderTop: '#ccc' },
    dark: { background: '#121212', cardBackground: '#1c1c1e', textPrimary: '#fff', textSecondary: '#aaa', ringBase: '#333', ringProgress: '#00bfff', primaryBlue: '#00bfff', borderTop: '#555' },
  };
  const theme = colors[colorScheme || 'light'];

  const roadAnim = useRef(new Animated.Value(0)).current;
  const routeAnim = useRef(new Animated.Value(0)).current;

  const [road, setRoad] = useState(0);
  const [route, setRoute] = useState(0);
  const [stand] = useState(uniqueStandNames.length); // Use actual count of unique stands

  const [roadsList, setRoadsList] = useState<RoadItem[]>([]);
  // Initialize start/end stand with the first two unique stand names
  const [startStand, setStartStand] = useState<string>(uniqueStandNames[0] || ''); 
  const [endStand, setEndStand] = useState<string>(uniqueStandNames[1] || uniqueStandNames[0] || '');     
  const [suggestedPath, setSuggestedPath] = useState<RoadItem[]>([]);


  useEffect(() => {
    const unsubscribe = fetchRoadsFromFirebase((roads) => {
      const mappedRoads = roads.map(r => {
        const mapEntry = coordsMap[r.id];
        return {
          ...r,
          startStandKey: mapEntry?.startName || r.id, // Ensure keys are mapped
          endStandKey: mapEntry?.endName || r.id,     // Ensure keys are mapped
        };
      }).filter(r => r.startStandKey && r.endStandKey);
  
      setRoadsList(mappedRoads);
      
      if (mappedRoads.length > 0 && !startStand && uniqueStandNames.length > 0) {
          setStartStand(uniqueStandNames[0]);
          setEndStand(uniqueStandNames[1] || uniqueStandNames[0]);
      }
      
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

  /**
   * Calculates the weighted score for a road. Lower score is better.
   * Score = Distance + (IRI_Score * 10) + (Traffic_Score * 10)
   */
  const scoreRoad = (r: RoadItem): number => {
    if (r.status === 'Closed') return Infinity;

    const iriScore = r.roadQuality === 'Smooth' ? 1 : r.roadQuality === 'Moderate' ? 5 : 10;
    const trafficScore = r.trafficLevel === 'Light' ? 1 : r.trafficLevel === 'Moderate' ? 5 : 10;
    // Safely parse distance, default to 1 if invalid/missing to ensure a minimum weight
    const distance = parseFloat(r.distance as string) || 1; 

    // Quality and Traffic are weighted more heavily than raw distance
    return distance + (iriScore * 10) + (trafficScore * 10);
  };

  // Memoize the graph to avoid rebuilding on every render
  const graph: GraphNode = useMemo((): GraphNode => {
    const newGraph: GraphNode = {};
  
    roadsList.forEach((r) => {
      const startKey = r.startStandKey;
      const endKey = r.endStandKey;
  
      if (!startKey || !endKey || startKey === endKey) return;
  
      if (!newGraph[startKey]) newGraph[startKey] = [];
      if (!newGraph[endKey]) newGraph[endKey] = [];
  
      const weight = scoreRoad(r);
      
      // Add edges in both directions (undirected graph)
      newGraph[startKey].push({ road: r, neighborKey: endKey, weight });
      newGraph[endKey].push({ road: r, neighborKey: startKey, weight });
    });
  
    return newGraph;
  }, [roadsList]);
  
  /**
   * Finds the best path using Dijkstra's algorithm based on the minimum weighted score.
   */
  const findBestPath = (start: string, end: string): RoadItem[] => {
    if (!graph[start] || !graph[end] || start === end) return [];

    const distances: Record<string, number> = {};
    const previousRoad: Record<string, RoadItem | null> = {};
    const nodes = new Set<string>();

    Object.keys(graph).forEach(k => { 
        distances[k] = Infinity; 
        previousRoad[k] = null; 
        nodes.add(k); 
    });
    distances[start] = 0;

    // Dijkstra's Core Logic (Unchanged and correct)
    while (nodes.size > 0) {
      const current = Array.from(nodes).reduce((a, b) => distances[a] < distances[b] ? a : b);
      nodes.delete(current);
      
      if (distances[current] === Infinity || current === end) break;

      graph[current].forEach(({ neighborKey, road, weight }) => {
        if (!nodes.has(neighborKey)) return; 
        
        const alt = distances[current] + weight;
        
        if (alt < distances[neighborKey]) { 
            distances[neighborKey] = alt; 
            previousRoad[neighborKey] = road;
        }
      });
    }

    // Path Reconstruction
    const path: RoadItem[] = [];
    let curr: string | null = end;

    while (curr && previousRoad[curr]) {
      const road = previousRoad[curr] as RoadItem;
      path.unshift(road);
      
      // Find the *other* end of the road to continue backtracking
      curr = (curr === road.startStandKey!) ? road.endStandKey! : road.startStandKey!; 
      
      if(curr === start) break; // Stop when the starting node is reached
    }

    // The path is valid only if the final 'curr' node reached is the 'start' node.
    // If the graph is disconnected, 'curr' might be null or point to another node.
    // Since we break when 'curr === start', we just need to verify the first road connects to start.
    if (path.length > 0) {
        const firstRoad = path[0];
        const isConnectedToStart = firstRoad.startStandKey === start || firstRoad.endStandKey === start;
        if (!isConnectedToStart) {
            return []; // No valid path found
        }
    }
    
    return path;
  };

  const handleSuggestPath = () => {
    // Check for invalid selection and use Alert only for user input errors
    if (!startStand || !endStand || startStand === endStand) {
        Alert.alert("Invalid Selection", "Please select a valid and different Start and End Stand.");
        setSuggestedPath([]);
        return;
    }

    const path = findBestPath(startStand, endStand);
    // REMOVED: Alert for "No Path Found" to satisfy the requirement.
    setSuggestedPath(path);
  };

  const calculateTotalScore = suggestedPath.reduce((acc, road) => acc + scoreRoad(road), 0);
  
  // Custom display name for stands in the Picker
  const getStandDisplayName = (standKey: string) => {
    const standDisplayMap: Record<string, string> = {
        "Darajani Market": "Darajani Market",
        "Kijangwani Bus Stand": "Kijangwani Bus Stand",
        "Mnazimmoja Grounds": "Mnazimmoja Grounds",
        "Mlandege Area": "Mlandege Area",
        "Saateni / Muembe Makumbi School": "Saateni/Muembe Makumbi School",
        "Mlandege Junction": "Mlandege Junction",
        "Kikwajuni": "Kikwajuni",
        "Kilimani Hospital Road": "Kilimani Hospital Road",
    };
    return standDisplayMap[standKey] || standKey;
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        {/* ... (Ring/Stats UI elements) ... */}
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
            <Text style={[styles.statValue, { color: theme.primaryBlue }]}>🚌 {stand}</Text>
          </View>
        </View>

        <View style={{ marginTop: 24, width: '100%' }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary, borderTopColor: theme.borderTop }]}>Suggest Best Path</Text>

          {/* Pickers use Stand Names (Graph Nodes) as value */}
          <Text style={{ color: theme.textSecondary, marginTop: 8 }}>Start Stand</Text>
          <Picker selectedValue={startStand} onValueChange={setStartStand} style={{ color: theme.textPrimary }}>
            {uniqueStandNames.map(name => <Picker.Item key={name} label={getStandDisplayName(name)} value={name} />)}
          </Picker>

          <Text style={{ color: theme.textSecondary, marginTop: 8 }}>End Stand</Text>
          <Picker selectedValue={endStand} onValueChange={setEndStand} style={{ color: theme.textPrimary }}>
            {uniqueStandNames.map(name => <Picker.Item key={name} label={getStandDisplayName(name)} value={name} />)}
          </Picker>


          <Button title="Suggest Best Path" color={theme.primaryBlue} onPress={handleSuggestPath} />

          {suggestedPath.length > 0 ? (
            <View style={{ marginTop: 16, padding: 12, borderWidth: 1, borderRadius: 8, borderColor: theme.ringBase }}>
              <Text style={[styles.statValue, { color: theme.primaryBlue, marginBottom: 8 }]}>
                 Best Route Score: {calculateTotalScore.toFixed(2)}
              </Text>
              {suggestedPath.map((roadItem, i) => (
                <Text key={roadItem.id} style={{ color: theme.textPrimary }}>
                  {i + 1}. **{roadNameMap[roadItem.id] || roadItem.name}** ({roadItem.distance})
                  {"\n  - "}Quality: **{roadItem.roadQuality}** | Traffic: **{roadItem.trafficLevel}**
                </Text>
              ))}
            </View>
          ) : (
             <Text style={{ color: theme.textSecondary, marginTop: 16, textAlign: 'center', fontWeight: 'bold' }}>
                 No path found between the selected stands. The network may be disconnected.
             </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 360, padding: 24, borderRadius: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 4 },
  ringWrapper: { marginBottom: 24, alignItems: 'center', justifyContent: 'center' },
  simplifiedRing: { width: 200, height: 200, borderRadius: 100, borderWidth: 15, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  ringOverlay: { position: 'absolute', top: -15, left: -15, width: 200, height: 200, borderRadius: 100, borderWidth: 15, borderColor: 'transparent' },
  centerTextContainer: { alignItems: 'center', justifyContent: 'center' },
  centerValue: { fontSize: 48, fontWeight: '800' },
  centerSubText: { fontSize: 18, fontWeight: '500' },
  sectionTitle: { fontSize: 22, fontWeight: '600', paddingTop: 16, borderTopWidth: 1, marginBottom: 16, width: '100%', textAlign: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 14, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: 'bold' },
});