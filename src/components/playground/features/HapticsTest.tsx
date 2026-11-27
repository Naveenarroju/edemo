import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function HapticsTest({ controls }: { controls: FeatureControls }) {
  useEffect(() => controls.setPermission("No runtime permission required"), [controls]);

  const run = async (label: string, action: () => Promise<void>) => {
    try {
      await action();
      controls.report("passed", `${label} haptic triggered. Vibration depends on device hardware/settings.`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : `${label} haptic failed.`);
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>No runtime permission is required; the device may have vibration disabled.</Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Light impact" onPress={() => run("Light impact", () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))} />
        <TestButton title="Medium impact" onPress={() => run("Medium impact", () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium))} />
        <TestButton title="Heavy impact" variant="secondary" onPress={() => run("Heavy impact", () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy))} />
        <TestButton title="Success" onPress={() => run("Success", () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success))} />
        <TestButton title="Warning" variant="secondary" onPress={() => run("Warning", () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning))} />
        <TestButton title="Error" variant="danger" onPress={() => run("Error", () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error))} />
      </View>
    </View>
  );
}
