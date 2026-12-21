import * as Linking from "expo-linking";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

const testUrl = "edemo://room/12345?source=playground";

export function DeepLinksTest({ controls }: { controls: FeatureControls }) {
  const incomingUrl = Linking.useURL();

  useEffect(() => {
    controls.setPermission("No runtime permission required; edemo scheme configured");
  }, [controls]);

  const parsed = incomingUrl ? Linking.parse(incomingUrl) : null;

  return (
    <View>
      <Text style={controlStyles.bodyText}>Test URI: {testUrl}</Text>
      <Text style={controlStyles.bodyText}>Incoming URL: {incomingUrl ?? "Waiting for a deep link"}</Text>
      {parsed ? (
        <Text style={controlStyles.bodyText}>
          Host: {parsed.hostname ?? "(none)"}{"\n"}
          Path: {parsed.path ?? "(none)"}{"\n"}
          Parameters: {JSON.stringify(parsed.queryParams ?? {})}
        </Text>
      ) : null}
      <View style={controlStyles.buttonRow}>
        <TestButton
          title="Open test deep link"
          onPress={async () => {
            try {
              await Linking.openURL(testUrl);
              controls.report("passed", "Opened the configured edemo:// link. Check the incoming URL above.");
            } catch (error) {
              controls.report("failed", error instanceof Error ? error.message : "Unable to open the deep link.");
            }
          }}
        />
      </View>
    </View>
  );
}
