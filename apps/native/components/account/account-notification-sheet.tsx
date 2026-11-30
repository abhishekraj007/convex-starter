import { useEffect, useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import { Button, CloseButton, Separator, Spinner } from "heroui-native";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { useTranslation } from "@/hooks/use-translation";
import { haptics } from "@/lib/haptics";
import { ExpoBottomSheet } from "@/components/expo-bottom-sheet";
import { ExpoSwitch } from "@/components/expo-switch";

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
    <ExpoBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={2}
            className="text-2xl font-semibold text-foreground"
          >
            {t("account.item.notifications")}
          </Text>
          <Text className="text-sm text-muted">
            {t("settings.notificationsDescription")}
          </Text>
        </View>
        <CloseButton
          accessibilityLabel={t("common.close")}
          onPress={() => onOpenChange(false)}
        />
      </View>

      <View className="mt-5 gap-4">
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
                <ExpoSwitch
                  value={isEnabled}
                  onValueChange={(selected) => {
                    void handleToggle(selected);
                  }}
                  disabled={isRequesting}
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
      </View>
    </ExpoBottomSheet>
  );
};
