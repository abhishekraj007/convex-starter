import { Image } from "expo-image";
import { Button, Surface, useThemeColor } from "heroui-native";
import { FileText, Trash2 } from "lucide-react-native";
import { memo } from "react";
import { Text, View } from "react-native";
import { formatFileSize, formatUploadDate } from "@/lib/format";

export type UploadItem = {
  _id: string;
  key: string;
  url: string | null;
  contentType: string;
  contentLength: number;
  uploadedAt: number;
};

type UploadRowProps = {
  upload: UploadItem;
  locale: string;
  onDelete: (key: string) => void;
};

export const UploadRow = memo(function UploadRow({
  upload,
  locale,
  onDelete,
}: UploadRowProps) {
  const muted = useThemeColor("muted");
  const danger = useThemeColor("danger");
  const isImage = upload.contentType.startsWith("image/");
  const fileName = upload.key.split("/").pop() ?? upload.key;

  return (
    <Surface className="flex-row items-center gap-3 rounded-2xl p-3">
      {isImage && upload.url ? (
        <Image
          source={{ uri: upload.url }}
          recyclingKey={upload._id}
          style={{ width: 64, height: 64, borderRadius: 12 }}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          accessibilityLabel={fileName}
        />
      ) : (
        <View
          className="items-center justify-center rounded-xl bg-default"
          style={{ width: 64, height: 64 }}
        >
          <FileText size={24} color={muted} />
        </View>
      )}

      <View className="flex-1 gap-1">
        <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
          {fileName}
        </Text>
        <Text className="text-xs text-muted">
          {formatFileSize(upload.contentLength, locale)}
        </Text>
        <Text className="text-xs text-muted">
          {formatUploadDate(upload.uploadedAt, locale)}
        </Text>
      </View>

      <Button
        variant="danger-soft"
        size="sm"
        isIconOnly
        accessibilityLabel={`Delete ${fileName}`}
        onPress={() => onDelete(upload.key)}
      >
        <Trash2 size={16} color={danger} />
      </Button>
    </Surface>
  );
});
