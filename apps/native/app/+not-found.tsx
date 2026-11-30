import { Container } from "@/components/container";
import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <Container>
        <View className="flex-1 items-center justify-center p-6">
          <View className="items-center gap-3">
            <Text className="text-6xl font-bold text-muted">404</Text>
            <Text
              accessibilityRole="header"
              className="text-2xl font-bold text-foreground"
            >
              Page not found
            </Text>
            <Text className="max-w-sm text-center text-base leading-6 text-muted">
              The link may be broken or the screen may have moved.
            </Text>
            <Link
              href="/"
              accessibilityRole="link"
              className="mt-2 rounded-full bg-accent px-6 py-3 text-base font-semibold text-accent-foreground"
            >
              Go home
            </Link>
          </View>
        </View>
      </Container>
    </>
  );
}
