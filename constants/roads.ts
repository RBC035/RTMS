
import { ref, onValue } from "firebase/database";
import { database } from "./config";

export type RoadItem = {
  id: string;
  name: string;
  distance: string;
  roadQuality: "Smooth" | "Moderate" | "Rough";
  trafficLevel: "Light" | "Moderate" | "Heavy";
  icon: string;
  status: "Open" | "Closed";
  startCoords: { latitude: number; longitude: number };
  endCoords: { latitude: number; longitude: number };
  startStandKey?: string;
  endStandKey?: string;
};

export const roadNameMap: Record<string, string> = {
  AB: "Karume Road",
  AD: "Benjamin Mkapa Road",
  AC: "Malawi Road",
  BC: "Mlandege Road",
  CD: "Felix Moumie Road",
};

export const coordsMap: Record<
  string,
  {
    startCoords: { latitude: number; longitude: number };
    startName: string;
    endCoords: { latitude: number; longitude: number };
    endName: string;
  }
> = {
  AB: {
    startCoords: { latitude: -6.1630, longitude: 39.1980 },
    startName: "Darajani Market",
    endCoords: { latitude: -6.1668, longitude: 39.2195 },
    endName: "Kijangwani Bus Stand",
  },
  AD: {
    startCoords: { latitude: -6.1600, longitude: 39.2000 },
    startName: "Michenzani Mall",
    endCoords: { latitude: -6.1597, longitude: 39.2060 },
    endName: "Mlandege Stand",
  },
  AC: {
    startCoords: { latitude: -6.1630, longitude: 39.1980 },
    startName: "Darajani Market",
    endCoords: { latitude: -6.1542, longitude: 39.2168 },
    endName: "Saateni / Muembe Makumbi School",
  },
  BC: {
    startCoords: { latitude: -6.1625, longitude: 39.2012 },
    startName: "Mlandege Junction",
    endCoords: { latitude: -6.1598, longitude: 39.2075 },
    endName: "Bakhresa Stand",
  },
  CD: {
    startCoords: { latitude: -6.1605, longitude: 39.2055 },
    startName: "Kijangwani Bus Stand",
    endCoords: { latitude: -6.1582, longitude: 39.2110 },
    endName: "Kilimani Hospital Road",
  },
};

export const fetchRoadsFromFirebase = (callback: (roads: RoadItem[]) => void) => {
  const roadsRef = ref(database, "road_Information/roads");

  return onValue(roadsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const mapped: RoadItem[] = Object.entries(data).map(([key, value]: [string, any]) => {
        // IRI → road quality
        const roadQuality =
          value.IRI === 0 ? "Smooth" :
            value.IRI === 1 ? "Moderate" :
              "Rough";

        // TRAFFIC → traffic level
        const trafficLevel =
          value.TRAFFIC === "E" || value.TRAFFIC === 0
            ? "Light"
            : value.TRAFFIC === "C"
              ? "Heavy"
              : "Moderate";

        const icon = "car.fill";

        return {
          id: key,
          name: roadNameMap[key] || key,
          distance: value.DISTANCE || 0,
          roadQuality,
          trafficLevel,
          icon,
          status: "Open",
          startCoords: coordsMap[key]?.startCoords || { latitude: 0, longitude: 0 },
          endCoords: coordsMap[key]?.endCoords || { latitude: 0, longitude: 0 },
        };
      });

      callback(mapped);
    } else {
      callback([]);
    }
  });
};

export const roads: RoadItem[] = [
  {
    id: "AB",
    name: "Karume Road",
    distance: "56 km",
    roadQuality: "Smooth",
    trafficLevel: "Light",
    icon: "car.fill",
    status: "Open",
    startCoords: { latitude: -3.3869, longitude: 36.6829 },
    endCoords: { latitude: -2.5164, longitude: 32.9008 },
  },
];





