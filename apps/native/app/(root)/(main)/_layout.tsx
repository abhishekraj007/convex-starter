import { Stack } from "expo-router";
import { ModalCloseButton } from "@/components/modal-close-button";
import { useNavigationOptions } from "@/hooks/useNavigationOptions";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function MainLayout() {
  const { root, standard, modal } = useNavigationOptions();

  return (
    <Stack screenOptions={root}>
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="features"
        options={{
          ...standard,
          title: "Components",
        }}
      />
      <Stack.Screen
        name="buy-credits"
        options={{
          ...modal,
          title: "Buy Credits",
          presentation: "modal",
          headerBackButtonDisplayMode: "minimal",
          headerLeft: () => <ModalCloseButton />,
        }}
      />
    </Stack>
  );
}
