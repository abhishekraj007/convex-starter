import { useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@convex-starter/backend/convex/_generated/api";
import Constants from "expo-constants";

// Configure notification behavior once at module scope.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function getExpoPushToken() {
  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    throw new Error(
      "Missing EAS project ID. Run EAS project init for this app and rebuild the native app.",
    );
  }

  const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
  return tokenData.data;
}

/**
 * Silent registration. This never asks for permission: the notification
 * screen asks in context when the user opts in. Here we only refresh the
 * token for users who already granted permission.
 */
export function usePushNotifications() {
  const { isAuthenticated } = useConvexAuth();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recordToken = useMutation(
    api.pushNotifications.recordPushNotificationToken,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let isMounted = true;

    const register = async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
          });
        }

        const { status } = await Notifications.getPermissionsAsync();
        if (status !== "granted") {
          return;
        }

        const token = await getExpoPushToken();
        if (!isMounted) {
          return;
        }

        setExpoPushToken(token);
        await recordToken({ token });
      } catch (registrationError) {
        if (isMounted) {
          setError(
            registrationError instanceof Error
              ? registrationError.message
              : "Could not register this device for notifications.",
          );
        }
      }
    };

    void register();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, recordToken]);

  return { expoPushToken, error };
}
