import { useConvexAuth, useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { useRouter } from "expo-router";
import {
  Button,
  Input,
  Label,
  Spinner,
  Surface,
  TextField,
  useThemeColor,
} from "heroui-native";
import { BellRing, Send } from "lucide-react-native";
import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { api } from "@convex-starter/backend/convex/_generated/api";
import { useTranslation } from "@/hooks/use-translation";
import { useNotificationSettings } from "@/hooks/useNotificationSettings";
import { haptics } from "@/lib/haptics";

export default function NotificationsScreen() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const { isAuthenticated } = useConvexAuth();
  const muted = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const accentForeground = useThemeColor("accent-foreground");
  const [title, setTitle] = useState("Hello from Convex");
  const [body, setBody] = useState("This is a test notification.");
  const [isSending, setIsSending] = useState(false);

  const {
    isEnabled,
    isRequesting,
    enableNotifications,
    checkPermissionStatus,
  } = useNotificationSettings();
  const userData = useQuery(
    api.user.fetchUserAndProfile,
    isAuthenticated ? {} : "skip",
  );
  const notifications = useQuery(
    api.pushNotifications.getMyNotifications,
    isAuthenticated ? { limit: 20 } : "skip",
  );
  const sendNotification = useMutation(
    api.pushNotifications.sendPushNotification,
  );

  const handleEnable = async () => {
    try {
      await enableNotifications();
      haptics.success();
      Alert.alert(t("alerts.success"), t("starter.notifications.enabledBody"));
    } catch {
      haptics.error();
      const isDenied = !(await checkPermissionStatus());
      Alert.alert(
        t("alerts.error"),
        isDenied
          ? t("notifications.permissionDeniedDescription")
          : t("notifications.requestFailed"),
      );
    }
  };

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert(t("alerts.error"), t("starter.notifications.missingFields"));
      return;
    }

    const userId = userData?.userMetadata?._id;
    if (!userId) {
      Alert.alert(t("alerts.error"), t("starter.notifications.missingUser"));
      return;
    }

    setIsSending(true);
    try {
      await sendNotification({
        to: userId,
        title: title.trim(),
        body: body.trim(),
        data: { timestamp: Date.now() },
      });
      haptics.success();
      Alert.alert(t("alerts.success"), t("starter.notifications.sentBody"));
    } catch (error) {
      haptics.error();
      Alert.alert(
        t("alerts.error"),
        error instanceof Error
          ? error.message
          : t("starter.notifications.sendFailed"),
      );
    } finally {
      setIsSending(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <BellRing size={40} color={muted} />
        <Text
          accessibilityRole="header"
          className="text-center text-lg font-semibold text-foreground"
        >
          {t("starter.notifications.signInTitle")}
        </Text>
        <Text className="max-w-xs text-center text-sm leading-5 text-muted">
          {t("starter.notifications.signInBody")}
        </Text>
        <Button variant="primary" onPress={() => router.push("/")}>
          <Button.Label>{t("common.signIn")}</Button.Label>
        </Button>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingBottom: 120,
        gap: 20,
      }}
      bottomOffset={24}
    >
      <Text className="text-base leading-6 text-muted">
        {t("starter.notifications.intro")}
      </Text>

      <Surface className="gap-3 rounded-3xl p-5">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1 gap-1">
            <Text
              accessibilityRole="header"
              className="text-base font-semibold text-foreground"
            >
              {t("starter.notifications.statusTitle")}
            </Text>
            <Text className="text-sm leading-5 text-muted">
              {isEnabled
                ? t("notifications.enabledRegistered")
                : t("starter.notifications.statusDisabled")}
            </Text>
          </View>
          <BellRing size={22} color={isEnabled ? accent : muted} />
        </View>

        {!isEnabled ? (
          <Button
            variant="primary"
            onPress={() => void handleEnable()}
            isDisabled={isRequesting}
          >
            {isRequesting ? (
              <Spinner size="sm" color={accentForeground} />
            ) : (
              <Button.Label>{t("notifications.enable")}</Button.Label>
            )}
          </Button>
        ) : null}
      </Surface>

      {isEnabled ? (
        <Surface className="gap-4 rounded-3xl p-5">
          <View className="gap-1">
            <Text
              accessibilityRole="header"
              className="text-lg font-semibold text-foreground"
            >
              {t("starter.notifications.composerTitle")}
            </Text>
            <Text className="text-sm leading-5 text-muted">
              {t("starter.notifications.composerBody")}
            </Text>
          </View>

          <TextField>
            <Label>{t("starter.notifications.titleLabel")}</Label>
            <Input
              value={title}
              onChangeText={setTitle}
              placeholder={t("starter.notifications.titlePlaceholder")}
              returnKeyType="next"
            />
          </TextField>

          <TextField>
            <Label>{t("starter.notifications.bodyLabel")}</Label>
            <Input
              value={body}
              onChangeText={setBody}
              placeholder={t("starter.notifications.bodyPlaceholder")}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={{ minHeight: 84 }}
            />
          </TextField>

          <Button
            variant="primary"
            onPress={() => void handleSend()}
            isDisabled={isSending}
          >
            {isSending ? (
              <Spinner size="sm" color={accentForeground} />
            ) : (
              <>
                <Send size={18} color={accentForeground} />
                <Button.Label>{t("starter.notifications.send")}</Button.Label>
              </>
            )}
          </Button>
        </Surface>
      ) : null}

      <View className="gap-3">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-foreground"
        >
          {t("starter.notifications.recent")}
        </Text>

        {notifications === undefined ? (
          <View className="items-center py-6">
            <Spinner />
          </View>
        ) : !notifications || notifications.length === 0 ? (
          <Surface className="items-center gap-2 rounded-2xl p-6">
            <BellRing size={28} color={muted} />
            <Text className="text-sm text-muted">
              {t("starter.notifications.empty")}
            </Text>
          </Surface>
        ) : (
          <View className="gap-2">
            {notifications.map((notification) => (
              <Surface
                key={notification.id}
                accessible
                accessibilityLabel={`${notification.title ?? ""}. ${notification.body ?? ""}`}
                className="gap-1 rounded-2xl p-4"
              >
                <Text className="text-base font-medium text-foreground">
                  {notification.title ?? t("starter.notifications.titleLabel")}
                </Text>
                <Text className="text-sm leading-5 text-muted">
                  {notification.body ?? ""}
                </Text>
                <Text className="text-xs text-muted">
                  {new Intl.DateTimeFormat(language, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(notification._creationTime))}
                </Text>
              </Surface>
            ))}
          </View>
        )}
      </View>
    </KeyboardAwareScrollView>
  );
}
