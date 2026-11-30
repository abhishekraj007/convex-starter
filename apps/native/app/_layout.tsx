import { Slot } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "../global.css";
import { HeroUINativeProvider } from "heroui-native";
import { AppThemeProvider, useAppTheme } from "@/contexts/app-theme-context";
import { PurchasesProvider } from "@/contexts/purchases-context";
import { I18nProvider } from "@/contexts/i18n-context";
import { PrivacyCover } from "@/components/privacy-cover";
import ConvexProvider from "@/providers/ConvexProvider";
import { useExpoUpdatesBootstrap } from "@/hooks/use-expo-updates-bootstrap";
import { hydrateHapticsPreference } from "@/lib/haptics";
import { preventSplashAutoHide } from "@/lib/splash";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

preventSplashAutoHide();

configureReanimatedLogger({
  level: ReanimatedLogLevel.error,
  strict: false,
});

function ThemedLayout() {
  const { isThemeLoaded } = useAppTheme();

  useEffect(() => {
    void hydrateHapticsPreference();
  }, []);

  if (!isThemeLoaded) {
    return null;
  }

  return (
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <View style={{ flex: 1 }}>
        <Slot />
        <PrivacyCover />
      </View>
    </HeroUINativeProvider>
  );
}

export default function Layout() {
  useExpoUpdatesBootstrap();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <ConvexProvider>
          <I18nProvider>
            <AppThemeProvider>
              <PurchasesProvider>
                <ThemedLayout />
              </PurchasesProvider>
            </AppThemeProvider>
          </I18nProvider>
        </ConvexProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
