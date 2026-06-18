import { RoadItem } from "./roads";

export type Stand = "Darajani" | "Kijangwani" | "Bakhresa" | "Saateni";

export const standKeyMap: Record<Stand, string> = {
    Darajani: "A",
    Kijangwani: "B",
    Bakhresa: "C",
    Saateni: "D",
  };

export interface Route {
  name: string;
  roads: RoadItem[];
}

export function getNumericIRI(quality: RoadItem["roadQuality"]): number {
  switch (quality) {
    case "Smooth":
      return 0; // best
    case "Moderate":
      return 1;
    case "Rough":
      return 2; // worst
    default:
      return 1;
  }
}

export function getNumericTraffic(level: RoadItem["trafficLevel"]): number {
  switch (level) {
    case "Light":
      return 0; // best
    case "Moderate":
      return 1;
    case "Heavy":
      return 2; // worst
    default:
      return 1;
  }
}



// Combine IRI, traffic, and distance into one score
export function calculateRoadScore(road: RoadItem): number {
    const iriScore = getNumericIRI(road.roadQuality);
    const trafficScore = getNumericTraffic(road.trafficLevel);
    const distanceValue = parseFloat(road.distance.toString().replace(/[^0-9.]/g, "")) || 0;
  
    // You can adjust weights here (total should = 1.0)
    const WEIGHTS = {
      iri: 0.4,
      traffic: 0.3,
      distance: 0.3,
    };
  
    // Weighted total cost (lower = better)
    const totalScore =
      iriScore * WEIGHTS.iri +
      trafficScore * WEIGHTS.traffic +
      distanceValue * WEIGHTS.distance;
  
    return totalScore;
  }
  
  // Calculate total score for a route
  export function calculateRouteScore(route: Route): number {
    return route.roads.reduce((sum, road) => sum + calculateRoadScore(road), 0);
  }
  
  // Find the best (lowest-cost) route
  export function findBestRoute(routes: Route[]): Route | null {
    if (routes.length === 0) return null;
    return routes.reduce((best, current) => {
      const bestScore = calculateRouteScore(best);
      const currentScore = calculateRouteScore(current);
      return currentScore < bestScore ? current : best;
    });
  }

export const possibleRoutes: Record<string, string[][]> = {
    "A-B": [
      ["AB", "CD"], // Karume → Felix Moumie
      ["AD", "AC", "CD"], // Benjamin Mkapa → Malawi → Felix Moumie
      ["AB", "BC", "AC", "CD"], // Karume → Mlandege → Malawi → Felix Moumie
      ["AD", "BC", "AB", "CD"], // Benjamin Mkapa → Mlandege → Karume → Felix Moumie
    ],
    "A-C": [
      ["AD", "AC"], // Benjamin Mkapa → Malawi
      ["AD", "AB", "BC", "AC"], // Benjamin → Karume → Mlandege → Malawi
      ["AD", "AB", "CD", "AC"], // Benjamin → Karume → Felix → Malawi
    ],
    "A-D": [
      ["AD"], // Direct Benjamin Mkapa
      ["AD", "AB", "BC", "AC"], // Benjamin → Karume → Mlandege → Malawi
      ["AD", "AB", "CD", "AC"], // Benjamin → Karume → Felix → Malawi
    ],
    "B-C": [
      ["CD", "AC"], // Felix → Malawi
      ["CD", "AB", "BC", "AC"], // Felix → Karume → Mlandege → Malawi
      ["CD", "AB", "AD", "AC"], // Felix → Karume → Benjamin → Malawi
    ],
    "B-D": [
      ["CD", "AC"], // Felix → Malawi
      ["CD", "AB", "BC", "AC"], // Felix → Karume → Mlandege → Malawi
      ["CD", "AB", "AD", "AC"], // Felix → Karume → Benjamin → Malawi
    ],
    "C-D": [
      ["AC"], // Direct Malawi
      ["AC", "BC", "AB", "CD"], // Malawi → Mlandege → Karume → Felix → Malawi
      ["AC", "AD", "AB", "BC", "AC"], // Malawi → Benjamin → Karume → Mlandege → Malawi
      ["AC", "AD", "AB", "CD", "AC"], // Malawi → Benjamin → Karume → Felix → Malawi
    ],
  };
  
export function buildRoutesFromFirebaseData(
    allRoads: RoadItem[],
    fromToKey: string
  ): Route[] {
    const combos = possibleRoutes[fromToKey] || [];
    const result: Route[] = [];
  
    combos.forEach((roadIdList, index) => {
      const roadsInRoute = roadIdList
        .map((id) => allRoads.find((r) => r.id === id))
        .filter(Boolean) as RoadItem[];
  
      if (roadsInRoute.length > 0) {
        result.push({
          name: `${fromToKey} Option ${index + 1}`,
          roads: roadsInRoute,
        });
      }
    });
  
    return result;
  }
  
  export function getBestRouteBetween(
    allRoads: RoadItem[],
    from: Stand,
    to: Stand
  ): Route | null {
    const key = `${standKeyMap[from]}-${standKeyMap[to]}`; // use the mapping
    const routes = buildRoutesFromFirebaseData(allRoads, key);
    return findBestRoute(routes);
  }
