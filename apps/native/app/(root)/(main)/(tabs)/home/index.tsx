import { useRouter } from "expo-router";
import { Button, Surface, useThemeColor } from "heroui-native";
import {
  Bell,
  CreditCard,
  Image as ImageIcon,
  LayoutGrid,
  Palette,
  UploadCloud,
  UserRound,
  Zap,
} from "lucide-react-native";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SymbolIcon } from "@/components/symbol-icon";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

const quickActions = [
  {
    id: "uploads",
    href: "/uploads" as const,
    titleKey: "starter.home.uploadsTitle",
    bodyKey: "starter.home.uploadsBody",
    sf: "arrow.up.circle.fill" as const,
    fallback: UploadCloud,
  },
  {
    id: "notifications",
    href: "/notifications" as const,
    titleKey: "starter.home.notificationsTitle",
    bodyKey: "starter.home.notificationsBody",
    sf: "bell.badge.fill" as const,
    fallback: Bell,
  },
  {
    id: "account",
    href: "/account" as const,
    titleKey: "starter.home.accountTitle",
    bodyKey: "starter.home.accountBody",
    sf: "person.crop.circle.fill" as const,
    fallback: UserRound,
  },
  {
    id: "components",
    href: "/features" as const,
    titleKey: "starter.home.componentsTitle",
    bodyKey: "starter.home.componentsBody",
    sf: "square.grid.2x2.fill" as const,
    fallback: LayoutGrid,
  },
];

const includedItems = [
  {
    id: "auth",
    titleKey: "starter.home.authTitle",
    bodyKey: "starter.home.authBody",
    sf: "person.badge.key.fill" as const,
    fallback: UserRound,
  },
  {
    id: "data",
    titleKey: "starter.home.dataTitle",
    bodyKey: "starter.home.dataBody",
    sf: "bolt.fill" as const,
    fallback: Zap,
  },
  {
    id: "media",
    titleKey: "starter.home.mediaTitle",
    bodyKey: "starter.home.mediaBody",
    sf: "photo.on.rectangle.angled" as const,
    fallback: ImageIcon,
  },
  {
    id: "billing",
    titleKey: "starter.home.billingTitle",
    bodyKey: "starter.home.billingBody",
    sf: "creditcard.fill" as const,
    fallback: CreditCard,
  },
  {
    id: "design",
    titleKey: "starter.home.designTitle",
    bodyKey: "starter.home.designBody",
    sf: "paintbrush.fill" as const,
    fallback: Palette,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const accent = useThemeColor("accent");
  const isAccessibilitySize = fontScale >= 1.35;
  const isCompact = width < 380;
  const isSingleColumn = isAccessibilitySize || isCompact;

  const horizontalPadding = 20;
  const gap = 12;
  const actionWidth = isSingleColumn
    ? "100%"
    : (width - horizontalPadding * 2 - gap) / 2;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: horizontalPadding,
        paddingBottom: 120,
        gap: 24,
      }}
    >
      <Surface className="gap-3 rounded-3xl p-5">
        <Text
          maxFontSizeMultiplier={1.8}
          className="text-xs font-semibold uppercase tracking-widest text-accent"
        >
          Convex + Expo
        </Text>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={2}
          className="text-2xl font-bold text-foreground"
        >
          {t("starter.home.welcomeTitle")}
        </Text>
        <Text className="text-base leading-6 text-muted">
          {t("starter.home.welcomeBody")}
        </Text>
        <Button
          variant="primary"
          className="mt-1 self-start"
          accessibilityLabel={t("starter.home.explore")}
          onPress={() => {
            haptics.selection();
            router.push("/features");
          }}
        >
          <Button.Label>{t("starter.home.explore")}</Button.Label>
        </Button>
      </Surface>

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-foreground"
        >
          {t("starter.home.quickActions")}
        </Text>
        <View className="flex-row flex-wrap" style={{ gap }}>
          {quickActions.map((action) => (
            <Pressable
              key={action.id}
              accessibilityRole="button"
              accessibilityLabel={`${t(action.titleKey)}. ${t(action.bodyKey)}`}
              onPress={() => {
                haptics.selection();
                router.push(action.href);
              }}
              style={({ pressed }) => ({
                width: actionWidth,
                opacity: pressed ? 0.65 : 1,
              })}
            >
              <Surface className="min-h-24 gap-2 rounded-2xl p-4">
                <SymbolIcon
                  sf={action.sf}
                  fallback={action.fallback}
                  size={22}
                  color={accent}
                />
                <Text className="text-base font-semibold text-foreground">
                  {t(action.titleKey)}
                </Text>
                <Text className="text-sm text-muted" numberOfLines={2}>
                  {t(action.bodyKey)}
                </Text>
              </Surface>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-foreground"
        >
          {t("starter.home.included")}
        </Text>
        <Surface className="gap-0 rounded-2xl p-0">
          {includedItems.map((item, index) => (
            <View
              key={item.id}
              accessible
              accessibilityLabel={`${t(item.titleKey)}. ${t(item.bodyKey)}`}
              className="flex-row items-start gap-3 p-4"
              style={{
                borderTopWidth: index === 0 ? 0 : 1,
                borderTopColor: "rgba(127,127,127,0.18)",
              }}
            >
              <View className="pt-0.5">
                <SymbolIcon
                  sf={item.sf}
                  fallback={item.fallback}
                  size={20}
                  color={accent}
                />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-base font-medium text-foreground">
                  {t(item.titleKey)}
                </Text>
                <Text className="text-sm leading-5 text-muted">
                  {t(item.bodyKey)}
                </Text>
              </View>
            </View>
          ))}
        </Surface>
      </View>
    </ScrollView>
  );
}
