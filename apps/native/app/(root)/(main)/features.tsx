import { Card, Spinner, useThemeColor } from "heroui-native";
import { Bell, User } from "lucide-react-native";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { LiquidGlassButton } from "@/components";
import { ZoomableImage } from "@/components/zoomable-image";

export default function FeaturesScreen() {
  const { width, fontScale } = useWindowDimensions();
  const accentFg = useThemeColor("accent-foreground");
  const defaultFg = useThemeColor("default-foreground");
  const fg = useThemeColor("foreground");

  const horizontalPadding = 20;
  const imageWidth = width - horizontalPadding * 2 - 40;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: horizontalPadding,
        paddingBottom: 40,
        gap: 16,
      }}
    >
      <Text className="text-base leading-6 text-muted">
        A small gallery of the primitives wired into this starter. Every
        control follows the active theme and Dynamic Type.
      </Text>

      <Card>
        <Card.Body className="gap-4">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-foreground"
          >
            Buttons
          </Text>
          <View className="gap-3">
            <LiquidGlassButton variant="primary" fullWidth>
              <Text style={{ color: accentFg }}>Primary</Text>
            </LiquidGlassButton>
            <LiquidGlassButton variant="secondary" fullWidth>
              <Bell size={18} color={defaultFg} />
              <Text style={{ color: defaultFg }}>Secondary</Text>
            </LiquidGlassButton>
            <LiquidGlassButton variant="tertiary" fullWidth>
              <User size={18} color={fg} />
              <Text style={{ color: fg }}>Tertiary</Text>
            </LiquidGlassButton>
            <LiquidGlassButton variant="outline" fullWidth>
              <User size={18} color={fg} />
              <Text style={{ color: fg }}>Outline</Text>
            </LiquidGlassButton>
          </View>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body className="gap-4">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-foreground"
          >
            Zoomable image
          </Text>
          <Text className="text-sm leading-5 text-muted">
            Tap the image to open a fullscreen viewer. Pinch to zoom, double-tap
            to zoom in, or swipe to dismiss.
          </Text>
          <ZoomableImage
            source={{ uri: "https://picsum.photos/seed/starter1/1200/900" }}
            style={{
              width: imageWidth,
              height: imageWidth * 0.75,
              borderRadius: 16,
            }}
            contentFit="cover"
            transition={150}
          />
        </Card.Body>
      </Card>

      <Card>
        <Card.Body className="gap-3">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-foreground"
          >
            Typography
          </Text>
          <Text className="text-3xl font-bold text-foreground">
            Large title
          </Text>
          <Text className="text-xl font-semibold text-foreground">
            Section title
          </Text>
          <Text className="text-base leading-6 text-foreground">
            Body text scales with the system text size. Layouts wrap instead of
            clipping, and controls keep a 44 pt hit target.
          </Text>
          <Text className="text-sm text-muted">
            Footnote for secondary information.
          </Text>
        </Card.Body>
      </Card>

      <Card>
        <Card.Body className="gap-3">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-foreground"
          >
            Loading
          </Text>
          <View className="flex-row items-center gap-3">
            <Spinner />
            <Text className="text-sm text-muted">
              Short waits use a spinner. Long jobs should show progress.
            </Text>
          </View>
        </Card.Body>
      </Card>
    </ScrollView>
  );
}
