import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { AppState, Platform, StyleSheet, View } from "react-native";
import { useAccessibilityPreferences } from "@/hooks/use-accessibility-preferences";

/**
 * Covers the app while it is in the app switcher so sensitive screens do not
 * leak into snapshots. Falls back to an opaque surface when Reduce
 * Transparency is enabled or when the app runs on Android.
 */
export function PrivacyCover() {
  const [isCovered, setIsCovered] = useState(AppState.currentState !== "active");
  const { reduceTransparency } = useAccessibilityPreferences();

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setIsCovered(state !== "active");
    });

    return () => subscription.remove();
  }, []);

  if (!isCovered) {
    return null;
  }

  const useBlur = Platform.OS === "ios" && !reduceTransparency;

  return (
    <View style={styles.root} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {useBlur ? <BlurView intensity={80} tint="systemChromeMaterial" style={StyleSheet.absoluteFill} /> : null}
      <View style={[StyleSheet.absoluteFill, styles.tint]} />
      <Image
        source={require("@/assets/images/splash-icon.png")}
        style={styles.icon}
        contentFit="contain"
        cachePolicy="memory-disk"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  tint: {
    backgroundColor: "rgba(0, 0, 0, 0.82)",
  },
  icon: {
    width: 88,
    height: 88,
    opacity: 0.9,
  },
});
