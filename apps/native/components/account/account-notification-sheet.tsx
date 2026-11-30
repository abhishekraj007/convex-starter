import { useEffect, useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import {
  ListGroup,
  Separator,
  Spinner,
} from "heroui-native";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
import { ExpoSwitch } from "@/components/expo-switch";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";

type AccountNotificationSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export const AccountNotificationSheet = ({
  isOpen,
  onOpenChange,
}: AccountNotificationSheetProps) => {
  const { t } = useTranslation();
  const {
    isEnabled,
    isRequesting,
    enableNotifications,
    disableNotifications,
    checkPermissionStatus,
  } = useNotificationSettings();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let isMounted = true;

    const syncPermissionStatus = async () => {
      const permissionGranted = await checkPermissionStatus();
      if (isMounted) {
        setHasPermission(permissionGranted);
      }
    };

    void syncPermissionStatus();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const handleToggle = async (enabled: boolean) => {
    try {
      if (enabled) {
        await enableNotifications();
        haptics.success();
      } else {
        await disableNotifications();
        haptics.selection();
      }

      const permissionGranted = await checkPermissionStatus();
      setHasPermission(permissionGranted);
    } catch (error) {
      haptics.error();
      const message =
        error instanceof Error
          ? error.message
          : t("notifications.requestFailed");
      const isPermissionError = message === "Permission denied";

      Alert.alert(
        t("alerts.error"),
        isPermissionError
          ? t("notifications.permissionDeniedDescription")
          : t("notifications.requestFailed"),
        isPermissionError
          ? [
              { text: t("alerts.cancel"), style: "cancel" },
              {
                text: t("nav.settings"),
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ]
          : [{ text: t("common.ok") }],
      );
    }
  };

  const statusDescription = isEnabled
    ? t("notifications.enabledRegistered")
    : hasPermission === true
      ? t("notifications.disabledInApp")
      : hasPermission === false
        ? t("notifications.disabledPrompt")
        : t("settings.notificationsDescription");

  return (
    <ExpoBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("account.item.notifications")}
      description={t("settings.notificationsDescription")}
      snapPoints={[{ fraction: 0.42 }]}
    >
      <ListGroup variant="transparent">
        <ListGroup.Item>
          <ListGroup.ItemContent>
            <ListGroup.ItemTitle>
              {t("notifications.enable")}
            </ListGroup.ItemTitle>
            <ListGroup.ItemDescription>
              {statusDescription}
            </ListGroup.ItemDescription>
          </ListGroup.ItemContent>
          <ListGroup.ItemSuffix>
            <View className="flex-row items-center gap-2">
              {isRequesting ? <Spinner size="sm" /> : null}
              <ExpoSwitch
                value={isEnabled}
                onValueChange={(selected) => {
                  void handleToggle(selected);
                }}
                disabled={isRequesting}
                accessibilityLabel={t("notifications.enable")}
              />
            </View>
          </ListGroup.ItemSuffix>
        </ListGroup.Item>

        {hasPermission === false ? (
          <>
            <Separator className="mx-4" />
            <ListGroup.Item
              accessibilityRole="button"
              onPress={() => {
                void Linking.openSettings();
              }}
            >
              <ListGroup.ItemContent>
                <ListGroup.ItemTitle>{t("nav.settings")}</ListGroup.ItemTitle>
                <ListGroup.ItemDescription>
                  {t("notifications.permissionDeniedDescription")}
                </ListGroup.ItemDescription>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix />
            </ListGroup.Item>
          </>
        ) : null}
      </ListGroup>
    </ExpoBottomSheet>
  );
};
