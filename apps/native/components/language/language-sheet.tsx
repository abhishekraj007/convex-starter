import { Check } from "lucide-react-native";
import { Fragment } from "react";
import { ListGroup, Separator, useThemeColor } from "heroui-native";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

type LanguageSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export const LanguageSheet = ({ isOpen, onOpenChange }: LanguageSheetProps) => {
  const { t, language, setLanguage, supportedLanguages } = useTranslation();
  const accent = useThemeColor("accent");

  return (
    <ExpoBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("account.sheet.title")}
      description={t("account.sheet.subtitle")}
      snapPoints={[{ fraction: 0.4 }]}
    >
      <ListGroup variant="transparent">
        {supportedLanguages.map((item, index) => {
          const isSelected = item.code === language;

          return (
            <Fragment key={item.code}>
              {index > 0 ? <Separator className="mx-4" /> : null}
              <ListGroup.Item
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  haptics.selection();
                  void setLanguage(item.code);
                }}
              >
                <ListGroup.ItemContent>
                  <ListGroup.ItemTitle
                    className={isSelected ? "text-accent" : undefined}
                  >
                    {item.label}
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
    </ExpoBottomSheet>
  );
};
