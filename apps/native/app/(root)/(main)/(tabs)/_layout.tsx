import { NativeTabs } from "expo-router/native-tabs";
import { useThemeColor } from "heroui-native";
import { Platform } from "react-native";
import { useTranslation } from "@/hooks/use-translation";

export default function TabsLayout() {
  const { t } = useTranslation();
  const accentColor = useThemeColor("accent");
  const mutedColor = useThemeColor("muted");
  const tabBackgroundColor = useThemeColor("surface");
  const borderColor = useThemeColor("border");

  return (
    <NativeTabs
      minimizeBehavior="onScrollDown"
      sidebarAdaptable
      tintColor={accentColor}
      iconColor={{ default: mutedColor, selected: accentColor }}
      labelStyle={{
        default: { color: mutedColor, fontSize: 11, fontWeight: "500" },
        selected: { color: accentColor, fontSize: 11, fontWeight: "600" },
      }}
      backgroundColor={tabBackgroundColor}
      shadowColor={borderColor}
      indicatorColor={accentColor}
      rippleColor={Platform.OS === "android" ? accentColor : undefined}
    >
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>{t("starter.tabs.home")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="uploads">
        <NativeTabs.Trigger.Label>
          {t("starter.tabs.uploads")}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "arrow.up.circle", selected: "arrow.up.circle.fill" }}
          md="upload"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="notifications">
        <NativeTabs.Trigger.Label>
          {t("starter.tabs.notifications")}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "bell", selected: "bell.fill" }}
          md="notifications"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>{t("starter.tabs.account")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "person.crop.circle",
            selected: "person.crop.circle.fill",
          }}
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
