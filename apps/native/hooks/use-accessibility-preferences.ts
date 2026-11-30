import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

export type AccessibilityPreferences = {
  reduceMotion: boolean;
  reduceTransparency: boolean;
  screenReaderEnabled: boolean;
  boldText: boolean;
  increaseContrast: boolean;
};

const initialPreferences: AccessibilityPreferences = {
  reduceMotion: false,
  reduceTransparency: false,
  screenReaderEnabled: false,
  boldText: false,
  increaseContrast: false,
};

/**
 * Reads the iOS accessibility settings that change how the UI should be
 * rendered. Every screen that animates, blurs, or draws glass should react to
 * these values instead of assuming the defaults.
 */
export function useAccessibilityPreferences() {
  const [preferences, setPreferences] =
    useState<AccessibilityPreferences>(initialPreferences);

  useEffect(() => {
    let isMounted = true;

    const readPreferences = async () => {
      const [
        reduceMotion,
        reduceTransparency,
        screenReaderEnabled,
        boldText,
        increaseContrast,
      ] = await Promise.all([
        AccessibilityInfo.isReduceMotionEnabled(),
        AccessibilityInfo.isReduceTransparencyEnabled(),
        AccessibilityInfo.isScreenReaderEnabled(),
        AccessibilityInfo.isBoldTextEnabled(),
        AccessibilityInfo.isDarkerSystemColorsEnabled(),
      ]);

      if (isMounted) {
        setPreferences({
          reduceMotion,
          reduceTransparency,
          screenReaderEnabled,
          boldText,
          increaseContrast,
        });
      }
    };

    void readPreferences();

    const subscriptions = [
      AccessibilityInfo.addEventListener("reduceMotionChanged", readPreferences),
      AccessibilityInfo.addEventListener(
        "reduceTransparencyChanged",
        readPreferences,
      ),
      AccessibilityInfo.addEventListener(
        "screenReaderChanged",
        readPreferences,
      ),
      AccessibilityInfo.addEventListener("boldTextChanged", readPreferences),
      AccessibilityInfo.addEventListener(
        "darkerSystemColorsChanged",
        readPreferences,
      ),
    ];

    return () => {
      isMounted = false;
      subscriptions.forEach((subscription) => subscription.remove());
    };
  }, []);

  return preferences;
}
