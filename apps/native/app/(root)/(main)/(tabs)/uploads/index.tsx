import { FlashList } from "@shopify/flash-list";
import { useConvexAuth, useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { useRouter } from "expo-router";
import { Spinner } from "heroui-native";
import { AccessibilityInfo, Alert, Text, View } from "react-native";
import { api } from "@convex-starter/backend/convex/_generated/api";
import { UploadComposer } from "@/components/uploads/upload-composer";
import { UploadEmpty } from "@/components/uploads/upload-empty";
import { UploadRow, type UploadItem } from "@/components/uploads/upload-row";
import { useTranslation } from "@/hooks/use-translation";
import { useImageUpload } from "@/hooks/use-image-upload";
import { haptics } from "@/lib/haptics";

export default function UploadsScreen() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const { isAuthenticated } = useConvexAuth();
  const uploads = useQuery(
    api.uploads.listUserUploads,
    isAuthenticated ? {} : "skip",
  );
  const deleteUpload = useMutation(api.uploads.deleteUpload);
  const { selectedImage, isUploading, pickImage, uploadImage } =
    useImageUpload();

  const handleUpload = async () => {
    const result = await uploadImage();

    if (result.ok) {
      Alert.alert(t("alerts.success"), t("starter.uploads.successBody"));
      return;
    }

    Alert.alert(t("alerts.error"), result.message);
  };

  const handleDelete = (key: string) => {
    Alert.alert(
      t("starter.uploads.deleteTitle"),
      t("starter.uploads.deleteBody"),
      [
        { text: t("alerts.cancel"), style: "cancel" },
        {
          text: t("alerts.delete"),
          style: "destructive",
          onPress: async () => {
            haptics.warning();
            try {
              await deleteUpload({ key });
              haptics.success();
              AccessibilityInfo.announceForAccessibility(
                t("starter.uploads.deletedAnnouncement"),
              );
            } catch {
              haptics.error();
              Alert.alert(t("alerts.error"), t("starter.uploads.deleteFailed"));
            }
          },
        },
      ],
    );
  };

  const isListLoading = uploads === undefined && isAuthenticated;

  return (
    <FlashList
      data={uploads ?? []}
      keyExtractor={(item: UploadItem) => item._id}
      renderItem={({ item }) => (
        <UploadRow upload={item} locale={language} onDelete={handleDelete} />
      )}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingBottom: 120,
      }}
      ListHeaderComponent={
        <View className="gap-5 pb-5">
          <Text className="text-base leading-6 text-muted">
            {t("starter.uploads.intro")}
          </Text>
          {isAuthenticated ? (
            <UploadComposer
              selectedImage={selectedImage}
              isUploading={isUploading}
              onPick={() => void pickImage()}
              onUpload={() => void handleUpload()}
            />
          ) : null}
          {isAuthenticated && uploads && uploads.length > 0 ? (
            <Text
              accessibilityRole="header"
              className="text-lg font-semibold text-foreground"
            >
              {t("starter.uploads.yourFiles")}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        isListLoading ? (
          <View className="items-center py-12">
            <Spinner size="lg" />
          </View>
        ) : (
          <UploadEmpty
            isAuthenticated={isAuthenticated}
            onSignIn={() => router.push("/")}
          />
        )
      }
    />
  );
}
