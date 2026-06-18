import React from 'react';
import { View, Text, StyleSheet, FlatList, useColorScheme } from 'react-native';
import { IconSymbol, type IconSymbolName } from '../../components/ui/icon-symbol';

type RoadItem = {
  id: string;
  name: string;
  distance: string;
  roadQuality: 'Smooth' | 'Moderate' | 'Rough';
  trafficLevel: 'Light' | 'Moderate' | 'Heavy';
  icon: IconSymbolName;
};

const roads: RoadItem[] = [
  { id: '1', name: 'Main Street', distance: '3 km', roadQuality: 'Smooth', trafficLevel: 'Light', icon: 'car.fill' },
  { id: '2', name: 'Broadway', distance: '5 km', roadQuality: 'Moderate', trafficLevel: 'Heavy', icon: 'car.fill' },
  { id: '3', name: 'Elm Avenue', distance: '2.5 km', roadQuality: 'Rough', trafficLevel: 'Moderate', icon: 'car.fill' },
  { id: '4', name: 'Oak Drive', distance: '4 km', roadQuality: 'Smooth', trafficLevel: 'Light', icon: 'car.fill' },
  { id: '5', name: 'Nyerere road', distance: '14 km', roadQuality: 'Smooth', trafficLevel: 'Moderate', icon: 'car.fill' },
];

const RoadOld = () => {
  const colorScheme = useColorScheme();

  const theme = {
    light: {
      background: '#f0f2f5',
      card: '#fff',
      textPrimary: '#000',
      textSecondary: '#555',
      iconDefault: '#00bfff',
      status: {
        good: '#16a34a',
        moderate: '#f59e0b',
        bad: '#dc2626',
      },
    },
    dark: {
      background: '#121212',
      card: '#1c1c1e',
      textPrimary: '#fff',
      textSecondary: '#aaa',
      iconDefault: '#38bdf8',
      status: {
        good: '#4ade80',
        moderate: '#fbbf24', 
        bad: '#f87171',
      },
    },
  };

  const colors = theme[colorScheme || 'light'];

  // road quality icon and color
  const getRoadQualityIcon = (quality: RoadItem['roadQuality']): IconSymbolName => {
    switch (quality) {
      case 'Smooth':
        return 'road.smooth';
      case 'Moderate':
        return 'road.moderate';
      case 'Rough':
        return 'road.rough';
      default:
        return 'road.smooth';
    }
  };

  const getRoadQualityColor = (quality: RoadItem['roadQuality']) => {
    switch (quality) {
      case 'Smooth':
        return colors.status.good;
      case 'Moderate':
        return colors.status.moderate;
      case 'Rough':
        return colors.status.bad;
      default:
        return colors.iconDefault;
    }
  };

  // traffic icon and color
  const getTrafficIcon = (level: RoadItem['trafficLevel']): IconSymbolName => {
    switch (level) {
      case 'Light':
        return 'traffic.light';
      case 'Moderate':
        return 'traffic.moderate';
      case 'Heavy':
        return 'traffic.heavy';
      default:
        return 'traffic.light';
    }
  };

  const getTrafficColor = (level: RoadItem['trafficLevel']) => {
    switch (level) {
      case 'Light':
        return colors.status.good;
      case 'Moderate':
        return colors.status.moderate;
      case 'Heavy':
        return colors.status.bad;
      default:
        return colors.iconDefault;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.textPrimary }]}>Road List</Text>

      <FlatList
        data={roads}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.roadCard, { backgroundColor: colors.card }]}>
            {/* Road Icon */}
            <View style={[styles.iconCircle, { backgroundColor: colors.iconDefault + '22' }]}>
              <IconSymbol name={item.icon} size={26} color={colors.iconDefault} />
            </View>

            {/* Road Info */}
            <View style={styles.roadInfo}>
              {/* Top Row: Name + Distance */}
              <View style={styles.topRow}>
                <Text style={[styles.roadName, { color: colors.textPrimary }]}>{item.name}</Text>
                <Text style={[styles.distance, { color: colors.textSecondary }]}>{item.distance}</Text>
              </View>

              {/* Bottom Row: Quality + Traffic with Icons */}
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
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    </View>
  );
};

export default RoadOld;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    marginTop: 46,
  },
  roadCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  roadInfo: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  roadName: { fontSize: 18, fontWeight: '600' },
  distance: { fontSize: 15, fontWeight: '500' },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  roadDetail: { fontSize: 14 },
});
