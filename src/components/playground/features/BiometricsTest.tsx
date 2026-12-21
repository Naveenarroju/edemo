import * as LocalAuthentication from "expo-local-authentication";
import { useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function BiometricsTest({ controls }: { controls: FeatureControls }) {
  const [availability, setAvailability] = useState("Not checked");

  const check = async () => {
    try {
      const [hasHardware, enrolled, level] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.getEnrolledLevelAsync(),
      ]);
      const status = `Hardware: ${hasHardware ? "Available" : "Unavailable"} · Enrolled: ${enrolled ? "Yes" : "No"} · Level: ${level}`;
      setAvailability(status);
      controls.setPermission("No separate runtime permission; device authentication prompt");
      controls.report(hasHardware && enrolled ? "passed" : "failed", status);
      return hasHardware && enrolled;
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to check biometrics.");
      return false;
    }
  };

  const authenticate = async () => {
    try {
      if (!(await check())) return;
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate for the playground test",
        cancelLabel: "Cancel",
      });
      controls.report(
        result.success ? "passed" : "failed",
        result.success ? "Biometric authentication succeeded." : `Authentication did not succeed (${result.error}).`,
      );
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Biometric authentication failed.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>{availability}</Text>
      <Text style={controlStyles.bodyText}>Requires enrolled fingerprint/biometric hardware and device credentials.</Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Check availability" onPress={async () => { await check(); }} />
        <TestButton title="Authenticate" variant="secondary" onPress={authenticate} />
      </View>
    </View>
  );
}
