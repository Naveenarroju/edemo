import { Accelerometer, Gyroscope } from "expo-sensors";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

type Vector = { x: number; y: number; z: number };
type SensorSubscription = ReturnType<typeof Accelerometer.addListener>;
const zero: Vector = { x: 0, y: 0, z: 0 };

function formatVector(value: Vector) {
  return `x ${value.x.toFixed(3)} · y ${value.y.toFixed(3)} · z ${value.z.toFixed(3)}`;
}

export function SensorsTest({ controls }: { controls: FeatureControls }) {
  const [accelerometer, setAccelerometer] = useState<Vector>(zero);
  const [gyroscope, setGyroscope] = useState<Vector>(zero);
  const [accelerometerAvailable, setAccelerometerAvailable] = useState<boolean | null>(null);
  const [gyroscopeAvailable, setGyroscopeAvailable] = useState<boolean | null>(null);
  const accelerometerSubscription = useRef<SensorSubscription | null>(null);
  const gyroscopeSubscription = useRef<SensorSubscription | null>(null);

  const stop = () => {
    accelerometerSubscription.current?.remove();
    gyroscopeSubscription.current?.remove();
    accelerometerSubscription.current = null;
    gyroscopeSubscription.current = null;
  };

  useEffect(() => stop, []);

  const start = async () => {
    stop();
    try {
      const [hasAccelerometer, hasGyroscope] = await Promise.all([
        Accelerometer.isAvailableAsync(),
        Gyroscope.isAvailableAsync(),
      ]);
      setAccelerometerAvailable(hasAccelerometer);
      setGyroscopeAvailable(hasGyroscope);
      controls.setPermission("No runtime permission required");
      if (!hasAccelerometer && !hasGyroscope) {
        controls.report("failed", "Neither accelerometer nor gyroscope is available on this device.");
        return;
      }
      if (hasAccelerometer) {
        Accelerometer.setUpdateInterval(500);
        accelerometerSubscription.current = Accelerometer.addListener(setAccelerometer);
      }
      if (hasGyroscope) {
        Gyroscope.setUpdateInterval(500);
        gyroscopeSubscription.current = Gyroscope.addListener(setGyroscope);
      }
      controls.report("passed", "Sensor updates started.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to start sensor updates.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Accelerometer: {accelerometerAvailable === null ? "Not checked" : accelerometerAvailable ? formatVector(accelerometer) : "Unsupported"}
      </Text>
      <Text style={controlStyles.bodyText}>
        Gyroscope: {gyroscopeAvailable === null ? "Not checked" : gyroscopeAvailable ? formatVector(gyroscope) : "Unsupported"}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Start sensor updates" onPress={start} />
        <TestButton
          title="Stop updates"
          variant="secondary"
          onPress={() => {
            stop();
            controls.report("passed", "Sensor updates stopped.");
          }}
        />
      </View>
    </View>
  );
}
