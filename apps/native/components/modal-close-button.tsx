import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native";
import { Pressable, Text } from "react-native";
import { useTranslation } from "@/hooks/use-translation";

type ModalCloseButtonProps = {
  label?: string;
};

export function ModalCloseButton({ label }: ModalCloseButtonProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const accent = useThemeColor("accent");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? t("common.close")}
      hitSlop={12}
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }

        router.replace("/home");
      }}
      style={{ paddingHorizontal: 4 }}
    >
      <Text className="text-base font-medium" style={{ color: accent }}>
        {label ?? t("common.close")}
      </Text>
    </Pressable>
  );
}
