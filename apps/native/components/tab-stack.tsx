import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { useNavigationOptions } from "@/hooks/useNavigationOptions";

type TabStackProps = {
  title: string;
  headerRight?: () => ReactNode;
  largeTitle?: boolean;
};

/**
 * Each native tab owns a stack so pushes keep the tab bar and use a real
 * UINavigationController header with large titles.
 */
export function TabStack({
  title,
  headerRight,
  largeTitle = true,
}: TabStackProps) {
  const { standard } = useNavigationOptions();

  return (
    <Stack screenOptions={standard}>
      <Stack.Screen
        name="index"
        options={{
          title,
          headerLargeTitleEnabled: largeTitle,
          headerRight,
        }}
      />
    </Stack>
  );
}
