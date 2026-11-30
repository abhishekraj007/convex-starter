import { Image } from "expo-image";
import { Button, Spinner, Surface, useThemeColor } from "heroui-native";
import { ImagePlus, UploadCloud } from "lucide-react-native";
import { Text, View } from "react-native";
import { useTranslation } from "@/hooks/use-translation";
import type { PickedImage } from "@/hooks/use-image-upload";

type UploadComposerProps = {
  selectedImage: PickedImage | null;
  isUploading: boolean;
  onPick: () => void;
  onUpload: () => void;
};

export function UploadComposer({
  selectedImage,
  isUploading,
  onPick,
  onUpload,
}: UploadComposerProps) {
  const { t } = useTranslation();
  const accent = useThemeColor("accent");
  const accentForeground = useThemeColor("accent-foreground");

  return (
    <Surface className="gap-4 rounded-3xl p-5">
      <View className="gap-1">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-foreground"
        >
          {t("starter.uploads.composerTitle")}
        </Text>
        <Text className="text-sm leading-5 text-muted">
          {t("starter.uploads.composerBody")}
        </Text>
      </View>

      {selectedImage ? (
        <Image
          source={{ uri: selectedImage.uri }}
          style={{
            width: "100%",
            aspectRatio: 16 / 10,
            borderRadius: 16,
          }}
          contentFit="cover"
          contentPosition="center"
          transition={150}
          cachePolicy="memory-disk"
          accessibilityLabel={t("starter.uploads.previewLabel")}
        />
      ) : null}

      <View className="gap-3">
        <Button
          variant="secondary"
          onPress={onPick}
          isDisabled={isUploading}
          accessibilityLabel={t("starter.uploads.select")}
        >
          <ImagePlus size={18} color={accent} />
          <Button.Label>{t("starter.uploads.select")}</Button.Label>
        </Button>

        <Button
          variant="primary"
          onPress={onUpload}
          isDisabled={!selectedImage || isUploading}
          accessibilityLabel={t("starter.uploads.upload")}
        >
          {isUploading ? (
            <Spinner size="sm" color={accentForeground} />
          ) : (
            <>
              <UploadCloud size={18} color={accentForeground} />
              <Button.Label>{t("starter.uploads.upload")}</Button.Label>
            </>
          )}
        </Button>
      </View>
    </Surface>
  );
}
