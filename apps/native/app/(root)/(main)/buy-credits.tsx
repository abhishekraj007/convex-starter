import { Button, Spinner, useThemeColor } from "heroui-native";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Check, Coins, Sparkles, Zap } from "lucide-react-native";
import { usePurchases } from "@/contexts/purchases-context";
import { useRouter } from "expo-router";
import type { PurchasesStoreProduct } from "react-native-purchases";
import Animated, {
  FadeInDown,
  FadeInUp,
  useReducedMotion,
  ZoomIn,
} from "react-native-reanimated";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function BuyCreditsScreen() {
  const accentColor = useThemeColor("accent");
  const surfaceColor = useThemeColor("surface");
  const foregroundColor = useThemeColor("foreground");
  const accentForeground = useThemeColor("accent-foreground");
  const reduceMotion = useReducedMotion();
  const { t } = useTranslation();

  const router = useRouter();
  const { creditPackages, isLoading, purchaseStoreProduct } = usePurchases();
  const [selectedProduct, setSelectedProduct] =
    useState<PurchasesStoreProduct>();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const sortedPackages = [...creditPackages].sort((a, b) => a.price - b.price);
  const popularIndex =
    sortedPackages.length === 0 ? -1 : Math.floor(sortedPackages.length / 2);

  useEffect(() => {
    if (sortedPackages.length === 0) {
      return;
    }

    const hasSelectedProduct = selectedProduct
      ? sortedPackages.some(
          (product) => product.identifier === selectedProduct.identifier,
        )
      : false;

    if (hasSelectedProduct) {
      return;
    }

    const defaultProduct = sortedPackages[popularIndex];

    if (defaultProduct) {
      setSelectedProduct(defaultProduct);
    }
  }, [popularIndex, selectedProduct, sortedPackages]);

  const handlePurchase = async () => {
    if (!selectedProduct) {
      return;
    }

    try {
      setIsPurchasing(true);
      const result = await purchaseStoreProduct(selectedProduct);

      if (result === "cancelled") {
        return;
      }

      if (result === "error") {
        haptics.error();
        Alert.alert(t("alerts.error"), t("starter.credits.purchaseFailed"));
        return;
      }

      haptics.success();
      router.back();
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <Animated.View
        entering={reduceMotion ? undefined : FadeInUp.duration(420)}
        className="items-center gap-2 px-5 pb-5 pt-6"
      >
        <View className="relative">
          <View
            className="absolute left-0 top-0 h-24 w-24 rounded-full opacity-20"
            style={{ backgroundColor: accentColor }}
          />
          <View
            className="h-18 w-18 items-center justify-center rounded-full shadow-lg"
            style={{ backgroundColor: accentColor }}
          >
            <Coins size={40} color={accentForeground} strokeWidth={2.5} />
          </View>
          {reduceMotion ? null : (
            <Animated.View
              entering={ZoomIn.delay(300)}
              className="absolute -right-1 -top-1"
            >
              <Sparkles size={20} color={accentColor} fill={accentColor} />
            </Animated.View>
          )}
        </View>

        <Text className="text-center text-base leading-6 text-muted">
          {t("starter.credits.intro")}
        </Text>
      </Animated.View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        {isLoading ? (
          <View className="items-center py-8">
            <Spinner size="lg" />
          </View>
        ) : sortedPackages.length === 0 ? (
          <View className="items-center gap-2 py-10">
            <Text
              accessibilityRole="header"
              className="text-lg font-semibold text-foreground"
            >
              {t("starter.credits.emptyTitle")}
            </Text>
            <Text className="max-w-xs text-center text-sm leading-5 text-muted">
              {t("starter.credits.emptyBody")}
            </Text>
          </View>
        ) : (
          <View className="gap-4">
            {sortedPackages.map((option, index) => {
              const isSelected =
                selectedProduct?.identifier === option.identifier;
              const isPopular = index === popularIndex;

              return (
                <AnimatedPressable
                  key={option.identifier}
                  entering={
                    reduceMotion ? undefined : FadeInDown.delay(index * 70)
                  }
                  accessibilityRole="radio"
                  accessibilityLabel={`${option.title}, ${option.priceString}`}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    haptics.selection();
                    setSelectedProduct(option);
                  }}
                >
                  <View className="relative">
                    {isPopular && (
                      <View
                        className="absolute -top-3 right-4 z-10 flex-row items-center gap-1 rounded-full px-4 py-1.5 shadow-md"
                        style={{ backgroundColor: accentColor }}
                      >
                        <Zap
                          size={12}
                          color={accentForeground}
                          fill={accentForeground}
                        />
                        <Text className="text-xs font-bold text-accent-foreground">
                          {t("starter.credits.popular")}
                        </Text>
                      </View>
                    )}

                    <View
                      className="rounded-3xl border-2 px-6 py-4"
                      style={{
                        backgroundColor: isSelected
                          ? accentColor
                          : surfaceColor,
                        borderColor: isSelected ? accentColor : "transparent",
                      }}
                    >
                      <PackageContent
                        option={option}
                        isSelected={isSelected}
                        foregroundColor={foregroundColor}
                        accentForeground={accentForeground}
                      />
                    </View>
                  </View>
                </AnimatedPressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Animated.View
        entering={reduceMotion ? undefined : FadeInUp.delay(250)}
        className="px-5 pb-8 pt-4"
      >
        <Button
          variant="primary"
          size="lg"
          onPress={() => void handlePurchase()}
          isDisabled={!selectedProduct || isPurchasing}
          className="w-full"
          accessibilityLabel={
            selectedProduct
              ? `${t("account.profile.buyCredits")} ${selectedProduct.title}`
              : t("starter.credits.selectPackage")
          }
        >
          {isPurchasing ? (
            <Spinner size="sm" color={accentForeground} />
          ) : (
            <Button.Label>
              {selectedProduct
                ? `${t("account.profile.buyCredits")} · ${selectedProduct.title}`
                : t("starter.credits.selectPackage")}
            </Button.Label>
          )}
        </Button>
      </Animated.View>
    </View>
  );
}

type PackageContentProps = {
  option: PurchasesStoreProduct;
  isSelected: boolean;
  foregroundColor: string;
  accentForeground: string;
};

function PackageContent({
  option,
  isSelected,
  foregroundColor,
  accentForeground,
}: PackageContentProps) {
  const contentColor = isSelected ? accentForeground : foregroundColor;

  return (
    <View className="flex-row items-center justify-between gap-4">
      <View className="flex-1 gap-1">
        <Text
          maxFontSizeMultiplier={2}
          className="text-2xl font-bold"
          style={{ color: contentColor }}
        >
          {option.title}
        </Text>
        <Text
          className="text-lg font-semibold"
          style={{ color: contentColor, opacity: 0.8 }}
        >
          {option.priceString}
        </Text>
      </View>

      <View
        className="h-10 w-10 items-center justify-center rounded-full"
        style={{
          backgroundColor: isSelected ? accentForeground : "transparent",
          borderWidth: 2,
          borderColor: isSelected ? accentForeground : `${foregroundColor}40`,
        }}
      >
        {isSelected && <Check size={20} color="#000" strokeWidth={3} />}
      </View>
    </View>
  );
}
