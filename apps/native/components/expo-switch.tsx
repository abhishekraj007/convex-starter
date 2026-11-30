import { Host, Switch } from "@expo/ui";
import { useThemeColor } from "heroui-native";
import { StyleSheet } from "react-native";

type ExpoSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/**
 * Native SwiftUI/Compose switch. It follows the active HeroUI theme through
 * the Host seed color.
 */
export function ExpoSwitch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
}: ExpoSwitchProps) {
  const accent = useThemeColor("accent");

  return (
    <Host
      matchContents
      seedColor={accent}
      accessibilityLabel={accessibilityLabel}
      style={styles.host}
    >
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
      />
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    width: 52,
    height: 32,
  },
});
