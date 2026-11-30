import { Check } from "lucide-react-native";
import { Fragment } from "react";
import {
  ListGroup,
  Separator,
  useThemeColor,
} from "heroui-native";
import { Text, View } from "react-native";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
import { useAppTheme, type ThemeName } from "@/contexts/app-theme-context";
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
  const { currentTheme, resolvedTheme, isLight, isSystemTheme, setTheme } =
    useAppTheme();
  const accent = useThemeColor("accent");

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
    <ExpoBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("account.item.appearance")}
      description={t("starter.appearance.description")}
      snapPoints={[{ fraction: 0.7 }]}
    >
      <View className="gap-2">
        <Text className="px-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {t("appearance.theme")}
        </Text>
        <ListGroup variant="transparent">
          {modeOptions.map((option, index) => {
            const isSelected = isSystemTheme
              ? option.id === "system"
              : option.id === resolvedTheme;

            return (
              <Fragment key={option.id}>
                {index > 0 ? <Separator className="mx-4" /> : null}
                <ListGroup.Item
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => void handleThemeMode(option.id)}
                >
                  <ListGroup.ItemContent>
                    <ListGroup.ItemTitle
                      className={isSelected ? "text-accent" : undefined}
                    >
                      {option.label}
                    </ListGroup.ItemTitle>
                  </ListGroup.ItemContent>
                  {isSelected ? (
                    <ListGroup.ItemSuffix>
                      <Check size={18} color={accent} />
                    </ListGroup.ItemSuffix>
                  ) : null}
                </ListGroup.Item>
              </Fragment>
            );
          })}
        </ListGroup>
      </View>

      <View className="gap-2">
        <Text className="px-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {t("appearance.color")}
        </Text>
        <ListGroup variant="transparent">
          {availableThemes.map((theme, index) => {
            const isSelected = getCurrentThemeId() === theme.id;

            return (
              <Fragment key={theme.id}>
                {index > 0 ? <Separator className="mx-4" /> : null}
                <ListGroup.Item
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => void handleThemeSelect(theme)}
                >
                  <ListGroup.ItemPrefix>
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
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
                          bottom: 0,
                          backgroundColor: theme.colors.secondary,
                        }}
                      />
                      <View
                        style={{
                          position: "absolute",
                          width: "50%",
                          height: "50%",
                          right: 0,
                          bottom: 0,
                          backgroundColor: theme.colors.tertiary,
                        }}
                      />
                    </View>
                  </ListGroup.ItemPrefix>
                  <ListGroup.ItemContent>
                    <ListGroup.ItemTitle
                      className={isSelected ? "text-accent" : undefined}
                    >
                      {theme.name}
                    </ListGroup.ItemTitle>
                  </ListGroup.ItemContent>
                  {isSelected ? (
                    <ListGroup.ItemSuffix>
                      <Check size={18} color={accent} />
                    </ListGroup.ItemSuffix>
                  ) : null}
                </ListGroup.Item>
              </Fragment>
            );
          })}
        </ListGroup>
      </View>
    </ExpoBottomSheet>
  );
};
