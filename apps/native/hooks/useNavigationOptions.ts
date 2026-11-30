import type { NativeStackNavigationOptions } from "expo-router";
import { useThemeColor } from "heroui-native";
import { useMemo } from "react";
import { Platform } from "react-native";
import { useAppTheme } from "@/contexts/app-theme-context";

export const useNavigationOptions = () => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const { isDark } = useAppTheme();

  return useMemo(() => {
    /**
     * The root options are used by the base stack navigator. Without a
     * background here the navigation container flashes white while pushing a
     * screen in dark mode.
     */
    const root: NativeStackNavigationOptions = {
      contentStyle: {
        backgroundColor: background,
      },
    };

    const base: NativeStackNavigationOptions = {
      headerTintColor: foreground,
      headerTitleAlign: "center",
      headerShadowVisible: false,
      headerLargeTitleShadowVisible: false,
      headerLargeTitleStyle: {
        color: foreground,
      },
      headerUserInterfaceStyle: isDark ? "dark" : "light",
      contentStyle: { backgroundColor: background },
    };

    return {
      root,
      standard: {
        ...base,
        headerStyle: {
          backgroundColor: Platform.OS === "ios" ? "transparent" : background,
        },
      },
      modal: {
        ...base,
        headerStyle: {
          backgroundColor: Platform.OS === "ios" ? "transparent" : background,
        },
      },
    };
  }, [background, foreground, isDark]);
};
