import * as Location from "expo-location";
import { useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function LocationTest({ controls }: { controls: FeatureControls }) {
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [backgroundStatus, setBackgroundStatus] = useState("Not requested");

  const getLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      controls.setPermission(`Foreground: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Foreground location permission was denied.");
        return;
      }
      if (!(await Location.hasServicesEnabledAsync())) {
        throw new Error("Location services are turned off on this device.");
      }
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords(location.coords);
      controls.report("passed", "Current foreground location received.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to get location.");
    }
  };

  const requestBackground = async () => {
    try {
      const foreground = await Location.getForegroundPermissionsAsync();
      if (!foreground.granted) {
        controls.setPermission("Foreground: Required before background access");
        controls.report("failed", "Grant foreground location before requesting background access.");
        return;
      }
      const permission = await Location.requestBackgroundPermissionsAsync();
      const status = permission.granted ? "Granted" : "Denied";
      setBackgroundStatus(status);
      controls.setPermission(`Foreground: Granted · Background: ${status}`);
      controls.report(
        permission.granted ? "passed" : "failed",
        permission.granted
          ? "Background location permission granted. This app does not run a background tracking task."
          : "Background permission was not granted. On Android 11+, select Allow all the time in system settings.",
      );
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to request background location.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Background capability: permission can be tested, but continuous tracking is not started.
        {"\n"}Background permission: {backgroundStatus}
      </Text>
      {coords ? (
        <Text style={controlStyles.bodyText}>
          Latitude: {coords.latitude.toFixed(6)}{"\n"}
          Longitude: {coords.longitude.toFixed(6)}{"\n"}
          Accuracy: {coords.accuracy == null ? "Unavailable" : `${coords.accuracy.toFixed(1)} m`}
        </Text>
      ) : null}
      <View style={controlStyles.buttonRow}>
        <TestButton title="Get current location" onPress={getLocation} />
        <TestButton
          title="Request background permission"
          variant="secondary"
          onPress={requestBackground}
        />
      </View>
    </View>
  );
}
