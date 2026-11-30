import { ListGroup, Spinner, useThemeColor } from "heroui-native";
import { Text, View } from "react-native";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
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
  const danger = useThemeColor("danger");

  return (
    <ExpoBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("account.actions.title")}
      description={t("starter.account.actionsDescription")}
      snapPoints={[{ fraction: 0.42 }]}
    >
      <View className="gap-2">
        <Text className="px-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {t("account.actions.clearCache")}
        </Text>
        <ListGroup variant="transparent">
          <ListGroup.Item
            accessibilityRole="button"
            disabled={isClearingCache || isDeletingUser}
            onPress={onClearCache}
          >
            <ListGroup.ItemContent>
              <ListGroup.ItemTitle>
                {isClearingCache
                  ? t("account.actions.clearingCache")
                  : t("account.actions.clearCache")}
              </ListGroup.ItemTitle>
              <ListGroup.ItemDescription>
                {t("alerts.clearCacheBody")}
              </ListGroup.ItemDescription>
            </ListGroup.ItemContent>
            <ListGroup.ItemSuffix>
              {isClearingCache ? <Spinner size="sm" /> : null}
            </ListGroup.ItemSuffix>
          </ListGroup.Item>
        </ListGroup>
      </View>

      <View className="gap-2">
        <Text className="px-4 text-xs font-semibold uppercase tracking-wide text-danger">
          {t("account.actions.dangerTitle")}
        </Text>
        <ListGroup variant="transparent">
          <ListGroup.Item
            accessibilityRole="button"
            disabled={isDeletingUser}
            onPress={onDeleteAccount}
          >
            <ListGroup.ItemContent>
              <ListGroup.ItemTitle className="text-danger">
                {isDeletingUser
                  ? t("account.actions.deleting")
                  : t("account.actions.delete")}
              </ListGroup.ItemTitle>
              <ListGroup.ItemDescription>
                {t("account.actions.dangerDescription")}
              </ListGroup.ItemDescription>
            </ListGroup.ItemContent>
            {isDeletingUser ? (
              <ListGroup.ItemSuffix>
                <Spinner size="sm" />
              </ListGroup.ItemSuffix>
            ) : (
              <ListGroup.ItemSuffix iconProps={{ color: danger }} />
            )}
          </ListGroup.Item>
        </ListGroup>
      </View>
    </ExpoBottomSheet>
  );
};
