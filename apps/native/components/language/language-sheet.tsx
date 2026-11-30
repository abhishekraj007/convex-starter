import { BottomSheet, RadioGroup } from "heroui-native";
import { View } from "react-native";
import { useBottomSheetController } from "@/hooks/use-bottom-sheet";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

type LanguageSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export const LanguageSheet = ({ isOpen, onOpenChange }: LanguageSheetProps) => {
  const { t, language, setLanguage, supportedLanguages } = useTranslation();
  const { ref, onDidDismiss } = useBottomSheetController({
    isOpen,
    onOpenChange,
  });

  return (
    <BottomSheet ref={ref} detents={["auto"]} onDidDismiss={onDidDismiss}>
      <BottomSheet.Content>
        <BottomSheet.Header className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <BottomSheet.Title maxFontSizeMultiplier={2}>{t("account.sheet.title")}</BottomSheet.Title>
            <BottomSheet.Description>
              {t("account.sheet.subtitle")}
            </BottomSheet.Description>
          </View>
          <BottomSheet.Close accessibilityLabel={t("common.close")} />
        </BottomSheet.Header>

        <BottomSheet.Body>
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
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
};
