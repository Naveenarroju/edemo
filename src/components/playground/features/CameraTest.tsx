import {
  CameraView,
  useCameraPermissions,
  type CameraType,
} from "expo-camera";
import { useEffect, useRef, useState } from "react";
import { Image, Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function CameraTest({ controls }: { controls: FeatureControls }) {
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState<CameraType>("back");
  const [flash, setFlash] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    if (permission?.granted) controls.setPermission("Camera: Granted");
  }, [controls, permission?.granted]);

  const takePhoto = async () => {
    try {
      const result = await camera.current?.takePictureAsync();
      if (!result) {
        throw new Error("Camera did not return a photo. Check camera availability.");
      }
      setPhotoUri(result.uri);
      controls.report("passed", `Photo captured: ${result.uri}`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Photo capture failed.");
    }
  };

  const allowCamera = async () => {
    const response = await requestPermission();
    controls.setPermission(`Camera: ${response.granted ? "Granted" : "Denied"}`);
    controls.report(
      response.granted ? "passed" : "failed",
      response.granted ? "Camera permission granted." : "Camera permission was denied.",
    );
  };

  if (!permission?.granted) {
    return (
      <View>
        <Text style={controlStyles.bodyText}>
          {permission ? "Camera permission is needed for preview and capture." : "Checking camera permission..."}
        </Text>
        <View style={controlStyles.buttonRow}>
          <TestButton title="Request camera permission" onPress={allowCamera} />
        </View>
      </View>
    );
  }

  return (
    <View>
      <View style={controlStyles.preview}>
        <CameraView
          ref={camera}
          style={{ flex: 1 }}
          facing={facing}
          flash={flash ? "on" : "off"}
          onCameraReady={() => setCameraReady(true)}
          onMountError={({ message }) => {
            setCameraReady(false);
            controls.report("failed", `Camera unavailable: ${message}`);
          }}
        />
      </View>
      <Text style={controlStyles.bodyText}>
        Flash toggle is device-dependent; some cameras do not include a flash.
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton
          title="Take photo"
          disabled={!cameraReady}
          onPress={takePhoto}
        />
        <TestButton
          title={`Camera: ${facing}`}
          variant="secondary"
          onPress={() => {
            setFacing((current) => (current === "back" ? "front" : "back"));
            setCameraReady(false);
            controls.report("passed", `Switched to the ${facing === "back" ? "front" : "back"} camera.`);
          }}
        />
        <TestButton
          title={flash ? "Flash off" : "Flash on"}
          variant="secondary"
          onPress={() => {
            setFlash((current) => !current);
            controls.report("passed", `Flash turned ${flash ? "off" : "on"}; capture result depends on hardware.`);
          }}
        />
      </View>
      {photoUri ? (
        <Image accessibilityLabel="Last captured photo" source={{ uri: photoUri }} style={controlStyles.imagePreview} />
      ) : null}
    </View>
  );
}
