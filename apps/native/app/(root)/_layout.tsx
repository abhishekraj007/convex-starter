import { Stack } from "expo-router";
import { useConvexAuth } from "convex/react";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { useAppTheme } from "@/contexts/app-theme-context";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { hideSplash } from "@/lib/splash";

export const unstable_settings = {
  anchor: "(main)",
};

export default function RootLayout() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { isDark } = useAppTheme();
  const themeColorForeground = useThemeColor("foreground");
  const background = useThemeColor("background");
  const [isBootstrapFinished, setIsBootstrapFinished] = useState(false);
  const didHideSplashRef = useRef(false);

  // Auth is the only remote state allowed to hold the splash. User profile
  // data loads behind the first interactive frame.
  usePushNotifications();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    setIsBootstrapFinished(true);
  }, [isLoading]);

  // Never let a slow network keep the splash on screen.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsBootstrapFinished(true);
    }, 2500);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isBootstrapFinished || didHideSplashRef.current) {
      return;
    }

    didHideSplashRef.current = true;
    hideSplash();
  }, [isBootstrapFinished]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerTitleAlign: "center",
          headerTransparent: true,
          headerUserInterfaceStyle: isDark ? "dark" : "light",
          headerTintColor: themeColorForeground,
          headerBackButtonDisplayMode: "generic",
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          contentStyle: {
            backgroundColor: background,
          },
        }}
      >
        <Stack.Protected guard={!isAuthenticated} redirectTo="/home">
          <Stack.Screen
            name="(auth)"
            options={{
              headerShown: false,
            }}
          />
        </Stack.Protected>
        <Stack.Screen
          name="(main)"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}
