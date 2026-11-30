import { BottomSheet, Host, RNHostView } from "@expo/ui";
import { useThemeColor } from "heroui-native";
import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ExpoBottomSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: ReactNode;
};

/**
 * Native @expo/ui sheet used for local settings sheets. Content stays React
 * Native (and therefore HeroUI) on every platform.
 */
export function ExpoBottomSheet({
  isOpen,
  onOpenChange,
  children,
}: ExpoBottomSheetProps) {
  const overlay = useThemeColor("overlay");
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width - 40, 520);

  return (
    <Host style={styles.host}>
      <BottomSheet
        isPresented={isOpen}
        onDismiss={() => onOpenChange(false)}
        containerColor={overlay}
        contentPadding={0}
        showDragIndicator
      >
        <RNHostView
          matchContents={{ vertical: true }}
          style={{ width: contentWidth }}
        >
          <View
            style={{
              width: contentWidth,
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: insets.bottom + 24,
            }}
          >
            {children}
          </View>
        </RNHostView>
      </BottomSheet>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    width: 0,
    height: 0,
  },
});
