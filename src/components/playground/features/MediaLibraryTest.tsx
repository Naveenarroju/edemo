import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { useState } from "react";
import { Image, Platform, Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function MediaLibraryTest({ controls }: { controls: FeatureControls }) {
  const [selected, setSelected] = useState<ImagePicker.ImagePickerAsset[]>([]);

  const pickImages = async () => {
    try {
      const permission = await MediaLibrary.requestPermissionsAsync(false, ["photo"]);
      controls.setPermission(`Photos: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted && Platform.OS !== "android") {
        controls.report("failed", "Photo-library permission was denied.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 5,
      });
      if (result.canceled) {
        controls.report("failed", "Image picker was cancelled.");
        return;
      }
      setSelected(result.assets);
      controls.report(
        "passed",
        `Selected ${result.assets.length} image(s).${permission.granted ? "" : " Android's system picker was used without broad library access."}`,
      );
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to pick images.");
    }
  };

  const saveImage = async () => {
    const image = selected[0];
    if (!image) {
      controls.report("failed", "Pick an image before saving.");
      return;
    }
    try {
      const permission = await MediaLibrary.requestPermissionsAsync(true, ["photo"]);
      controls.setPermission(`Photos: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Permission to save to the photo library was denied.");
        return;
      }
      await MediaLibrary.Asset.create(image.uri);
      controls.report("passed", "Selected image saved to the device library.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to save image.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        {selected.length ? `${selected.length} image(s) selected` : "No images selected"}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Pick image(s)" onPress={pickImages} />
        <TestButton title="Save first image" variant="secondary" disabled={!selected.length} onPress={saveImage} />
      </View>
      {selected.map((asset) => (
        <Image
          key={asset.assetId ?? asset.uri}
          accessibilityLabel="Selected image"
          source={{ uri: asset.uri }}
          style={controlStyles.imagePreview}
        />
      ))}
    </View>
  );
}
