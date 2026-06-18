import { IconSymbolName } from "../components/ui/icon-symbol";

export type Route = {
    id: string;
    name: string;
    distance: string;
    duration: string;
    startLocation: string;
    endLocation: string;
    mode: "car" | "walk" | "bike" | "bus";
    trafficLevel: "Light" | "Moderate" | "Heavy";
    status: "Open" | "Closed" | "Under Maintenance";
    icon: IconSymbolName;
};

export const routes: Route[] = [
    {
        id: "1",
        name: "Darajani Street",
        distance: "12 km",
        duration: "25 min",
        startLocation: "Mpendae",
        endLocation: "Darajani Souk",
        mode: "car",
        trafficLevel: "Moderate",
        status: "Open",
        icon: "car.fill",
    },
    {
        id: "2",
        name: "Fumba town",
        distance: "8 km",
        duration: "1 hr 10 min",
        startLocation: "Maungani",
        endLocation: "Fumba beach",
        mode: "walk",
        trafficLevel: "Light",
        status: "Open",
        icon: "figure.walk",
    },
    {
        id: "3",
        name: "Uwanja wa ndege",
        distance: "15 km",
        duration: "35 min",
        startLocation: "Darajani",
        endLocation: "Kiembe samaki",
        mode: "bike",
        trafficLevel: "Moderate",
        status: "Open",
        icon: "bicycle",
    },
    {
        id: "4",
        name: "Kwerekwe sokoni",
        distance: "10 km",
        duration: "30 min",
        startLocation: "Fuoni",
        endLocation: "Kwerekwe",
        mode: "bus",
        trafficLevel: "Heavy",
        status: "Under Maintenance",
        icon: "bus",
    },
    {
        id: "5",
        name: "Amani stadium",
        distance: "20 km",
        duration: "1 hr 45 min",
        startLocation: "Mtoni kidatu",
        endLocation: "Amani",
        mode: "walk",
        trafficLevel: "Light",
        status: "Closed",
        icon: "figure.walk",
    },
];
