import { Button, CloseButton, Separator } from "heroui-native";
import { Trash2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { useTranslation } from "@/hooks/use-translation";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";

type AccountActionsSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isClearingCache: boolean;
  isDeletingUser: boolean;
  onClearCache: () => void;
  onDeleteAccount: () => void;
};

export const AccountActionsSheet = ({
  isOpen,
  onOpenChange,
  isClearingCache,
  isDeletingUser,
  onClearCache,
  onDeleteAccount,
}: AccountActionsSheetProps) => {
  const { t } = useTranslation();
  return (
    <ExpoBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={2}
            className="text-2xl font-semibold text-foreground"
          >
            {t("account.actions.title")}
          </Text>
          <Text className="text-sm text-muted">
            {t("starter.account.actionsDescription")}
          </Text>
        </View>
        <CloseButton
          accessibilityLabel={t("common.close")}
          onPress={() => onOpenChange(false)}
        />
      </View>

      <View className="mt-5 gap-4">
          <Button
            variant="secondary"
            isDisabled={isClearingCache || isDeletingUser}
            onPress={onClearCache}
          >
            <Text className="text-base font-medium text-foreground">
              {isClearingCache
                ? t("account.actions.clearingCache")
                : t("account.actions.clearCache")}
            </Text>
          </Button>

          <Separator />

          <View className="gap-2">
            <Text
              accessibilityRole="header"
              className="text-lg font-semibold text-danger"
            >
              {t("account.actions.dangerTitle")}
            </Text>
            <Text className="text-sm leading-5 text-muted">
              {t("account.actions.dangerDescription")}
            </Text>
            <Button
              className="mt-1"
              variant="danger"
              isDisabled={isDeletingUser}
              onPress={onDeleteAccount}
            >
              <Trash2 size={18} color="white" />
              <Button.Label>
                {isDeletingUser
                  ? t("account.actions.deleting")
                  : t("account.actions.delete")}
              </Button.Label>
            </Button>
          </View>
      </View>
    </ExpoBottomSheet>
  );
};
