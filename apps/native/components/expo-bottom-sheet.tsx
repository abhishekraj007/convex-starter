import { BottomSheet, Host, RNHostView } from "@expo/ui";
import { CloseButton, useThemeColor } from "heroui-native";
import { useTranslation } from "@/hooks/use-translation";
import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SnapPoint =
  | "half"
  | "full"
  | { fraction: number }
  | { height: number };

type ExpoBottomSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description?: string;
  snapPoints?: SnapPoint[];
  children: ReactNode;
};

/**
 * Native @expo/ui sheet used for local settings sheets. Content stays React
 * Native (and therefore HeroUI) on every platform.
 */
export function ExpoBottomSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  snapPoints = [{ fraction: 0.55 }],
  children,
}: ExpoBottomSheetProps) {
  const overlay = useThemeColor("overlay");
  const { t } = useTranslation();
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
        snapPoints={snapPoints}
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
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1 gap-1">
                <Text
                  accessibilityRole="header"
                  maxFontSizeMultiplier={2}
                  className="text-2xl font-semibold text-foreground"
                >
                  {title}
                </Text>
                {description ? (
                  <Text className="text-sm leading-5 text-muted">
                    {description}
                  </Text>
                ) : null}
              </View>
              <CloseButton
                accessibilityLabel={t("common.close")}
                onPress={() => onOpenChange(false)}
              />
            </View>

            <View className="mt-5 gap-4">{children}</View>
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
