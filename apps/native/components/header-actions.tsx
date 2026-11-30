import { useQuery } from "convex-helpers/react/cache";
import { useConvexAuth } from "convex/react";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native";
import { Crown, Coins } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { api } from "@convex-starter/backend";
import { SymbolIcon } from "@/components/symbol-icon";
import { usePurchases } from "@/contexts/purchases-context";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

export function HeaderActions() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated } = useConvexAuth();
  const { presentPaywall } = usePurchases();
  const accent = useThemeColor("accent");
  const muted = useThemeColor("muted");
  const userData = useQuery(
    api.user.fetchUserAndProfile,
    isAuthenticated ? {} : "skip",
  );

  if (!isAuthenticated) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("common.signIn")}
        hitSlop={12}
        onPress={() => router.push("/")}
        style={{ paddingHorizontal: 4 }}
      >
        <Text
          maxFontSizeMultiplier={1.5}
          className="text-base font-semibold text-accent"
        >
          {t("common.signIn")}
        </Text>
      </Pressable>
    );
  }

  const credits = userData?.profile?.credits ?? 0;

  return (
    <View className="flex-row items-center gap-4" style={{ paddingHorizontal: 2 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Premium"
        accessibilityHint="Opens the premium paywall"
        hitSlop={10}
        onPress={() => {
          haptics.selection();
          void presentPaywall();
        }}
      >
        <SymbolIcon
          sf="crown.fill"
          fallback={Crown}
          size={19}
          maxScale={1.2}
          color={accent}
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${credits} credits`}
        accessibilityHint="Opens the credit store"
        hitSlop={10}
        onPress={() => {
          haptics.selection();
          router.push("/buy-credits");
        }}
        className="flex-row items-center gap-1"
      >
        <SymbolIcon
          sf="creditcard.fill"
          fallback={Coins}
          size={16}
          maxScale={1.2}
          color={muted}
        />
        <Text
          maxFontSizeMultiplier={1.4}
          className="text-sm font-semibold text-foreground"
        >
          {credits.toLocaleString()}
        </Text>
      </Pressable>
    </View>
  );
}
