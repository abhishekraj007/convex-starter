import { BottomSheet, Button, Separator } from "heroui-native";
import { Trash2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { useBottomSheetController } from "@/hooks/use-bottom-sheet";
import { useTranslation } from "@/hooks/use-translation";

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
  const { ref, onDidDismiss } = useBottomSheetController({
    isOpen,
    onOpenChange,
  });

  return (
    <BottomSheet ref={ref} detents={["auto"]} onDidDismiss={onDidDismiss}>
      <BottomSheet.Content>
        <BottomSheet.Header className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <BottomSheet.Title maxFontSizeMultiplier={2}>{t("account.actions.title")}</BottomSheet.Title>
            <BottomSheet.Description>
              {t("starter.account.actionsDescription")}
            </BottomSheet.Description>
          </View>
          <BottomSheet.Close accessibilityLabel={t("common.close")} />
        </BottomSheet.Header>

        <BottomSheet.Body className="gap-4">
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
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
};
