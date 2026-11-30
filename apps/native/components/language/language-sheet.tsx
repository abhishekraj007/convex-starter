import { CloseButton, RadioGroup } from "heroui-native";
import { Text, View } from "react-native";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

type LanguageSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export const LanguageSheet = ({ isOpen, onOpenChange }: LanguageSheetProps) => {
  const { t, language, setLanguage, supportedLanguages } = useTranslation();

  return (
    <ExpoBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={2}
            className="text-2xl font-semibold text-foreground"
          >
            {t("account.sheet.title")}
          </Text>
          <Text className="text-sm text-muted">
            {t("account.sheet.subtitle")}
          </Text>
        </View>
        <CloseButton
          accessibilityLabel={t("common.close")}
          onPress={() => onOpenChange(false)}
        />
      </View>

      <View className="mt-5">
        <RadioGroup
          value={language}
          onValueChange={(value) => {
            haptics.selection();
            void setLanguage(value as typeof language);
          }}
          className="gap-3"
        >
          {supportedLanguages.map((item) => (
            <RadioGroup.Item key={item.code} value={item.code}>
              {item.label}
            </RadioGroup.Item>
          ))}
        </RadioGroup>
      </View>
    </ExpoBottomSheet>
  );
};
