import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<string, ComponentProps<typeof MaterialIcons>["name"]>;
export type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "square.grid.2x2.fill": "grid-view",
  "lightbulb.fill": "lightbulb",
  "person.crop.circle.fill": "person",
  "car.fill": "directions-car",
  bicycle: "directions-bike",
  bus: "directions-bus",
  "figure.walk": "directions-walk",
  "point.topleft.down.curvedto.point.bottomright.up": "alt-route",
  "arrow.triangle.turn.up.right.diamond.fill": "turn-right",

  // Road quality icons
  "road.smooth": "straighten",
  "road.moderate": "waves",
  "road.rough": "terrain",

  // Traffic level icons
  "traffic.light": "traffic",
  "traffic.moderate": "commute",
  "traffic.heavy": "local-shipping",

  "road.open": "check-circle",
  "road.closed": "cancel",
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <MaterialIcons
      color={color}
      size={size}
      name={MAPPING[name]}
      style={style}
    />
  );
}
