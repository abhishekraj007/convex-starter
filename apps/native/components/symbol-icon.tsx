import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { LucideIcon } from "lucide-react-native";
import { useWindowDimensions, type ColorValue } from "react-native";

type SymbolName = Extract<NonNullable<SymbolViewProps["name"]>, string>;

type SymbolIconProps = {
  sf: SymbolName;
  fallback: LucideIcon;
  size?: number;
  color?: ColorValue;
  weight?: SymbolViewProps["weight"];
  /** Upper bound for Dynamic Type icon scaling. */
  maxScale?: number;
};

/**
 * SF Symbols on iOS with a lucide fallback on every other platform. Use it
 * wherever the icon is the only content of a control and always pair it with
 * an accessibility label on the parent.
 */
export function SymbolIcon({
  sf,
  fallback: Fallback,
  size = 20,
  color,
  weight = "semibold",
  maxScale = 1.6,
}: SymbolIconProps) {
  const { fontScale } = useWindowDimensions();
  const scaledSize = Math.round(size * Math.min(fontScale, maxScale));

  return (
    <SymbolView
      name={sf}
      size={scaledSize}
      weight={weight}
      type="hierarchical"
      tintColor={color}
      fallback={
        <Fallback size={scaledSize} color={color} strokeWidth={2.4} />
      }
    />
  );
}
