import { useMutation } from "convex/react";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import { api } from "@convex-starter/backend/convex/_generated/api";
import { haptics } from "@/lib/haptics";

export type PickedImage = ImagePicker.ImagePickerAsset;

export function useImageUpload() {
  const generateUploadUrl = useMutation(api.uploads.generateUploadUrlWithUser);
  const syncMetadata = useMutation(api.uploads.syncMetadata);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<PickedImage | null>(null);

  const pickImage = async () => {
    // PHPicker on iOS does not require photo-library permission.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    setSelectedImage(result.assets[0]);
    haptics.selection();
    return result.assets[0];
  };

  const uploadImage = async () => {
    if (!selectedImage) {
      return { ok: false as const, message: "Choose an image first." };
    }

    setIsUploading(true);

    try {
      const result = await generateUploadUrl({});
      const response = await fetch(selectedImage.uri);
      const blob = await response.blob();
      const contentType =
        blob.type || selectedImage.mimeType || "application/octet-stream";

      const uploadResponse = await fetch(result.url, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: blob,
      });

      if (!uploadResponse.ok) {
        throw new Error("The upload was rejected.");
      }

      await syncMetadata({ key: result.key });
      setSelectedImage(null);
      haptics.success();
      AccessibilityInfo.announceForAccessibility("Upload complete");

      return { ok: true as const };
    } catch (error) {
      haptics.error();
      return {
        ok: false as const,
        message:
          error instanceof Error
            ? error.message
            : "The upload could not be completed.",
      };
    } finally {
      setIsUploading(false);
    }
  };

  return {
    selectedImage,
    isUploading,
    pickImage,
    uploadImage,
    clearSelection: () => setSelectedImage(null),
  };
}
