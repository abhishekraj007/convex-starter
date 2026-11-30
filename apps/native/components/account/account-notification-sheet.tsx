import { useEffect, useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import {
  BottomSheet,
  Button,
  Separator,
  Spinner,
  Switch,
} from "heroui-native";
import { useBottomSheetController } from "@/hooks/use-bottom-sheet";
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
  const { ref, onDidDismiss } = useBottomSheetController({
    isOpen,
    onOpenChange,
  });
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
    <BottomSheet ref={ref} detents={["auto"]} onDidDismiss={onDidDismiss}>
      <BottomSheet.Content>
        <BottomSheet.Header className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <BottomSheet.Title maxFontSizeMultiplier={2}>
              {t("account.item.notifications")}
            </BottomSheet.Title>
            <BottomSheet.Description>
              {t("settings.notificationsDescription")}
            </BottomSheet.Description>
          </View>
          <BottomSheet.Close accessibilityLabel={t("common.close")} />
        </BottomSheet.Header>

        <BottomSheet.Body className="gap-4">
          <View className="rounded-3xl bg-overlay p-4">
            <View className="flex-row items-center justify-between gap-4">
              <View className="flex-1 gap-1">
                <Text className="text-base font-medium text-foreground">
                  {t("notifications.enable")}
                </Text>
                <Text className="text-sm leading-5 text-muted">
                  {statusDescription}
                </Text>
              </View>

              <View className="flex-row items-center gap-2">
                {isRequesting ? <Spinner size="sm" /> : null}
                <Switch
                  isSelected={isEnabled}
                  onSelectedChange={(selected) => {
                    void handleToggle(selected);
                  }}
                  isDisabled={isRequesting}
                  accessibilityLabel={t("notifications.enable")}
                />
              </View>
            </View>
          </View>

          {hasPermission === false ? (
            <>
              <Separator />
              <View className="gap-3">
                <Text className="text-sm leading-5 text-muted">
                  {t("notifications.permissionDeniedDescription")}
                </Text>
                <Button
                  variant="secondary"
                  onPress={() => {
                    void Linking.openSettings();
                  }}
                >
                  <Button.Label>{t("nav.settings")}</Button.Label>
                </Button>
              </View>
            </>
          ) : null}
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
};
