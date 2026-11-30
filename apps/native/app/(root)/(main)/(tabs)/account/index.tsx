import { Fragment, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { ListGroup, Separator, Spinner } from "heroui-native";
import { api, useQuery } from "@convex-starter/backend";
import { useConvexAuth } from "convex/react";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import {
  AccountActionsSheet,
  AccountAppearanceSheet,
  AccountGuestSummary,
  AccountLinkItem,
  AccountNotificationSheet,
  AccountProfileSummary,
  AccountSectionCard,
} from "@/components/account";
import { LanguageSheet } from "@/components/language/language-sheet";
import { ExpoSwitch } from "@/components/expo-switch";
import { authClient } from "@/lib/betterAuth/client";
import { usePurchases } from "@/contexts/purchases-context";
import { useAccountSections } from "@/hooks/use-account-sections";
import { useClearAppCache } from "@/hooks/use-clear-app-cache";
import { useTranslation } from "@/hooks/use-translation";
import { haptics, setHapticsEnabled, useHapticsEnabled } from "@/lib/haptics";

export default function AccountScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth();
  const { presentPaywall, logOutPurchases, resumePurchasesIdentity } =
    usePurchases();
  const { clearAppCache, isClearingCache } = useClearAppCache();
  const isHapticsEnabled = useHapticsEnabled();
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [isNotificationSheetOpen, setIsNotificationSheetOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isAccountActionsOpen, setIsAccountActionsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const { sections } = useAccountSections({
    onOpenAppearance: () => setIsAppearanceOpen(true),
    onOpenNotifications: () => setIsNotificationSheetOpen(true),
    onOpenLanguage: () => setIsLanguageOpen(true),
    onOpenAccountActions: () => setIsAccountActionsOpen(true),
    isAuthenticated,
  });
  const userData = useQuery(
    api.user.fetchUserAndProfile,
    isAuthenticated ? {} : "skip",
  );

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      try {
        await logOutPurchases();
      } catch (error) {
        console.error("[Sign out] Failed to detach RevenueCat:", error);
      }

      const { error } = await authClient.signOut();

      if (error) {
        try {
          await resumePurchasesIdentity();
        } catch (resumeError) {
          console.error(
            "[Sign out] Failed to restore RevenueCat identity:",
            resumeError,
          );
        }
        Alert.alert(t("alerts.error"), error.message || "Failed to sign out");
        return;
      }

      router.replace("/");
    } catch (error) {
      console.error("[Sign out] Failed to log out:", error);
      try {
        await resumePurchasesIdentity();
      } catch (resumeError) {
        console.error(
          "[Sign out] Failed to restore RevenueCat identity:",
          resumeError,
        );
      }
      Alert.alert(t("alerts.error"), "Failed to sign out");
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleClearCache = async () => {
    setIsAccountActionsOpen(false);

    try {
      await clearAppCache();
      Alert.alert(t("alerts.success"), t("alerts.clearCacheSuccess"));
    } catch (error) {
      console.error("Failed to clear app cache", error);
      Alert.alert(t("alerts.error"), t("alerts.clearCacheFailed"));
    }
  };

  const handleDeleteUser = async () => {
    setIsDeletingUser(true);

    try {
      try {
        await logOutPurchases();
      } catch (error) {
        console.error("[Delete user] Failed to detach RevenueCat:", error);
      }

      const { error } = await authClient.deleteUser();

      if (error) {
        try {
          await resumePurchasesIdentity();
        } catch (resumeError) {
          console.error(
            "[Delete user] Failed to restore RevenueCat identity:",
            resumeError,
          );
        }
        Alert.alert(t("alerts.error"), error.message || "Failed to delete user");
        return;
      }

      router.replace("/");
    } catch (error) {
      console.error("[Delete user] Failed to delete user:", error);
      try {
        await resumePurchasesIdentity();
      } catch (resumeError) {
        console.error(
          "[Delete user] Failed to restore RevenueCat identity:",
          resumeError,
        );
      }
      Alert.alert(t("alerts.error"), "Failed to delete user");
    } finally {
      setIsDeletingUser(false);
    }
  };

  if (isAuthLoading || (isAuthenticated && userData === undefined)) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Spinner />
      </View>
    );
  }

  const version = Application.nativeApplicationVersion ?? "1.0.0";
  const build = Application.nativeBuildVersion;

  return (
    <>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 120,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {isAuthenticated && userData?.userMetadata ? (
          <AccountProfileSummary
            name={userData.profile?.name || t("account.profile.noName")}
            email={userData.userMetadata.email}
            credits={userData.profile?.credits ?? 0}
            isPremium={Boolean(userData.profile?.isPremium)}
            onBuyCredits={() => router.push("/buy-credits")}
            onShowSubscription={() => {
              void presentPaywall();
            }}
          />
        ) : (
          <AccountGuestSummary onLogin={() => router.push("/")} />
        )}

        <View className="gap-2">
          <Text
            accessibilityRole="header"
            className="px-4 text-xs font-semibold uppercase tracking-wide text-muted"
          >
            {t("starter.account.preferences")}
          </Text>

          <ListGroup variant="secondary">
            <ListGroup.Item>
              <ListGroup.ItemContent>
                <ListGroup.ItemTitle>
                  {t("starter.account.haptics")}
                </ListGroup.ItemTitle>
                <ListGroup.ItemDescription>
                  {t("starter.account.hapticsDescription")}
                </ListGroup.ItemDescription>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                <ExpoSwitch
                  value={isHapticsEnabled}
                  onValueChange={(selected) => {
                    setHapticsEnabled(selected);
                    if (selected) {
                      haptics.success();
                    }
                  }}
                  accessibilityLabel={t("starter.account.haptics")}
                />
              </ListGroup.ItemSuffix>
            </ListGroup.Item>

            <Separator className="mx-4" />

            <ListGroup.Item>
              <ListGroup.ItemContent>
                <ListGroup.ItemTitle>
                  {t("starter.account.version")}
                </ListGroup.ItemTitle>
              </ListGroup.ItemContent>
              <ListGroup.ItemSuffix>
                <Text
                  selectable
                  className="text-sm text-muted"
                >
                  {build ? `${version} (${build})` : version}
                </Text>
              </ListGroup.ItemSuffix>
            </ListGroup.Item>
          </ListGroup>
        </View>

        {sections.map((section) => (
          <AccountSectionCard
            key={section.id}
            title={section.title}
            description={section.description || ""}
          >
            {section.items.map((item) => (
              <Fragment key={item.id}>
                <AccountLinkItem
                  title={item.title}
                  description={item.description || ""}
                  icon={item.icon}
                  onPress={item.onPress}
                />
              </Fragment>
            ))}
          </AccountSectionCard>
        ))}

        {isAuthenticated ? (
          <ListGroup variant="secondary">
            <ListGroup.Item
              accessibilityRole="button"
              accessibilityLabel={t("account.actions.signOut")}
              disabled={isSigningOut}
              onPress={() => {
                Alert.alert(t("alerts.signOutTitle"), t("alerts.signOutBody"), [
                  { text: t("alerts.cancel"), style: "cancel" },
                  {
                    text: t("account.actions.signOut"),
                    style: "destructive",
                    onPress: () => {
                      void handleSignOut();
                    },
                  },
                ]);
              }}
            >
              <ListGroup.ItemContent className="items-center">
                <ListGroup.ItemTitle className="text-center text-danger">
                  {isSigningOut
                    ? t("account.actions.signingOut")
                    : t("account.actions.signOut")}
                </ListGroup.ItemTitle>
              </ListGroup.ItemContent>
              {isSigningOut ? (
                <ListGroup.ItemSuffix>
                  <Spinner size="sm" />
                </ListGroup.ItemSuffix>
              ) : null}
            </ListGroup.Item>
          </ListGroup>
        ) : null}
      </ScrollView>

      <AccountAppearanceSheet
        isOpen={isAppearanceOpen}
        onOpenChange={setIsAppearanceOpen}
      />
      {isAuthenticated ? (
        <AccountNotificationSheet
          isOpen={isNotificationSheetOpen}
          onOpenChange={setIsNotificationSheetOpen}
        />
      ) : null}
      <LanguageSheet isOpen={isLanguageOpen} onOpenChange={setIsLanguageOpen} />
      {isAuthenticated ? (
        <AccountActionsSheet
          isOpen={isAccountActionsOpen}
          onOpenChange={setIsAccountActionsOpen}
          isClearingCache={isClearingCache}
          isDeletingUser={isDeletingUser}
          onClearCache={() => {
            Alert.alert(
              t("alerts.clearCacheTitle"),
              t("alerts.clearCacheBody"),
              [
                { text: t("alerts.cancel"), style: "cancel" },
                {
                  text: t("chat.clear"),
                  onPress: () => {
                    void handleClearCache();
                  },
                },
              ],
            );
          }}
          onDeleteAccount={() => {
            Alert.alert(t("alerts.deleteTitle"), t("alerts.deleteBody"), [
              { text: t("alerts.cancel"), style: "cancel" },
              {
                text: t("alerts.delete"),
                style: "destructive",
                onPress: () => {
                  void handleDeleteUser();
                },
              },
            ]);
          }}
        />
      ) : null}
    </>
  );
}
