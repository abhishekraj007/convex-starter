import { BottomSheet, Button, useThemeColor } from "heroui-native";
import { Pressable, Text, View } from "react-native";
import { useAppTheme, type ThemeName } from "@/contexts/app-theme-context";
import { useBottomSheetController } from "@/hooks/use-bottom-sheet";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

type ThemeOption = {
  id: string;
  name: string;
  lightVariant: ThemeName;
  darkVariant: ThemeName;
  colors: { primary: string; secondary: string; tertiary: string };
};

const availableThemes: ThemeOption[] = [
  {
    id: "default",
    name: "Default",
    lightVariant: "light",
    darkVariant: "dark",
    colors: {
      primary: "#006FEE",
      secondary: "#17C964",
      tertiary: "#F5A524",
    },
  },
  {
    id: "lavender",
    name: "Lavender",
    lightVariant: "lavender-light",
    darkVariant: "lavender-dark",
    colors: {
      primary: "hsl(270 50% 75%)",
      secondary: "hsl(160 40% 70%)",
      tertiary: "hsl(45 55% 75%)",
    },
  },
  {
    id: "mint",
    name: "Mint",
    lightVariant: "mint-light",
    darkVariant: "mint-dark",
    colors: {
      primary: "hsl(165 45% 70%)",
      secondary: "hsl(145 50% 68%)",
      tertiary: "hsl(55 60% 75%)",
    },
  },
  {
    id: "sky",
    name: "Sky",
    lightVariant: "sky-light",
    darkVariant: "sky-dark",
    colors: {
      primary: "hsl(200 50% 72%)",
      secondary: "hsl(175 45% 70%)",
      tertiary: "hsl(48 58% 75%)",
    },
  },
];

type AccountAppearanceSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export const AccountAppearanceSheet = ({
  isOpen,
  onOpenChange,
}: AccountAppearanceSheetProps) => {
  const { t } = useTranslation();
  const {
    currentTheme,
    resolvedTheme,
    isLight,
    isSystemTheme,
    setTheme,
  } = useAppTheme();
  const { ref, onDidDismiss } = useBottomSheetController({
    isOpen,
    onOpenChange,
  });

  const getCurrentThemeId = () => {
    if (currentTheme.startsWith("lavender")) return "lavender";
    if (currentTheme.startsWith("mint")) return "mint";
    if (currentTheme.startsWith("sky")) return "sky";
    return "default";
  };

  const handleThemeMode = async (mode: ThemeName) => {
    haptics.selection();
    await setTheme(mode);
  };

  const handleThemeSelect = async (theme: ThemeOption) => {
    haptics.selection();
    const variant = isLight ? theme.lightVariant : theme.darkVariant;
    await setTheme(variant);
  };

  const modeOptions: Array<{ id: ThemeName; label: string }> = [
    { id: "system", label: t("starter.appearance.system") },
    { id: "light", label: t("appearance.light") },
    { id: "dark", label: t("appearance.dark") },
  ];

  return (
    <BottomSheet ref={ref} detents={["auto"]} onDidDismiss={onDidDismiss}>
      <BottomSheet.Content>
        <BottomSheet.Header className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <BottomSheet.Title maxFontSizeMultiplier={2}>{t("account.item.appearance")}</BottomSheet.Title>
            <BottomSheet.Description>
              {t("starter.appearance.description")}
            </BottomSheet.Description>
          </View>
          <BottomSheet.Close accessibilityLabel={t("common.close")} />
        </BottomSheet.Header>

        <BottomSheet.Body className="gap-5">
          <View className="gap-2">
            <Text
              accessibilityRole="header"
              className="text-sm font-medium text-muted"
            >
              {t("appearance.theme")}
            </Text>
            <View className="flex-row gap-2">
              {modeOptions.map((option) => {
                const isSelected = isSystemTheme
                  ? option.id === "system"
                  : option.id === resolvedTheme;

                return (
                  <Button
                    key={option.id}
                    variant={isSelected ? "primary" : "secondary"}
                    className="flex-1"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => void handleThemeMode(option.id)}
                  >
                    <Button.Label>{option.label}</Button.Label>
                  </Button>
                );
              })}
            </View>
          </View>

          <View className="gap-2">
            <Text
              accessibilityRole="header"
              className="text-sm font-medium text-muted"
            >
              {t("appearance.color")}
            </Text>
            <View className="flex-row justify-between gap-3 py-2">
              {availableThemes.map((theme) => (
                <ThemeOptionButton
                  key={theme.id}
                  theme={theme}
                  isActive={getCurrentThemeId() === theme.id}
                  onPress={() => void handleThemeSelect(theme)}
                />
              ))}
            </View>
          </View>
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
};

const ThemeOptionButton = ({
  theme,
  isActive,
  onPress,
}: {
  theme: ThemeOption;
  isActive: boolean;
  onPress: () => void;
}) => {
  const accent = useThemeColor("accent");

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={theme.name}
      accessibilityState={{ selected: isActive }}
      className="items-center"
    >
      <View className="items-center gap-2">
        <View style={{ position: "relative", padding: 5 }}>
          {isActive ? (
            <View
              style={{
                position: "absolute",
                width: 60,
                height: 60,
                borderRadius: 30,
                borderWidth: 3,
                borderColor: accent,
                top: 0,
                left: 0,
              }}
            />
          ) : null}

          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <View
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                backgroundColor: theme.colors.primary,
              }}
            />
            <View
              style={{
                position: "absolute",
                width: "100%",
                height: "50%",
                backgroundColor: theme.colors.secondary,
                bottom: 0,
              }}
            />
            <View
              style={{
                position: "absolute",
                width: "50%",
                height: "50%",
                backgroundColor: theme.colors.tertiary,
                bottom: 0,
                right: 0,
              }}
            />
          </View>
        </View>
        <Text className="text-xs text-foreground">{theme.name}</Text>
      </View>
    </Pressable>
  );
};
