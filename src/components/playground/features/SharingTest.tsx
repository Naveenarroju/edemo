import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { useEffect } from "react";
import { Share, Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function SharingTest({ controls }: { controls: FeatureControls }) {
  useEffect(() => controls.setPermission("No runtime permission required"), [controls]);

  const shareText = async () => {
    try {
      await Share.share({ message: "Testing the Android native share sheet from Expo." });
      controls.report("passed", "Text share sheet opened.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to share text.");
    }
  };

  const shareLocalFile = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error("Native file sharing is not available on this platform.");
      }
      const file = new File(Paths.cache, "playground-share.txt");
      if (file.exists) file.delete();
      file.create({ intermediates: true });
      await file.write("A local file created by the Expo native features playground.");
      await Sharing.shareAsync(file.uri, { mimeType: "text/plain", dialogTitle: "Share test file" });
      controls.report("passed", `Local file shared: ${file.uri}`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to share the local file.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>Opens the Android system share sheet. File sharing requires a compatible receiver.</Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Share text" onPress={shareText} />
        <TestButton title="Share local file" variant="secondary" onPress={shareLocalFile} />
      </View>
    </View>
  );
}
