import { Button, useThemeColor } from "heroui-native";
import { Lock, UploadCloud } from "lucide-react-native";
import { Text, View } from "react-native";
import { useTranslation } from "@/hooks/use-translation";

type UploadEmptyProps = {
  isAuthenticated: boolean;
  onSignIn: () => void;
};

export function UploadEmpty({ isAuthenticated, onSignIn }: UploadEmptyProps) {
  const { t } = useTranslation();
  const muted = useThemeColor("muted");
  const Icon = isAuthenticated ? UploadCloud : Lock;

  return (
    <View className="items-center gap-3 px-6 py-12">
      <Icon size={40} color={muted} />
      <Text
        accessibilityRole="header"
        className="text-center text-lg font-semibold text-foreground"
      >
        {isAuthenticated
          ? t("starter.uploads.emptyTitle")
          : t("starter.uploads.signInTitle")}
      </Text>
      <Text className="max-w-xs text-center text-sm leading-5 text-muted">
        {isAuthenticated
          ? t("starter.uploads.emptyBody")
          : t("starter.uploads.signInBody")}
      </Text>
      {!isAuthenticated ? (
        <Button variant="primary" onPress={onSignIn} className="mt-2">
          <Button.Label>{t("common.signIn")}</Button.Label>
        </Button>
      ) : null}
    </View>
  );
}
