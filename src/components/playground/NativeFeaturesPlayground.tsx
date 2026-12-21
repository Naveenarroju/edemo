import { useCallback, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  FeatureCard,
  type FeatureControls,
  type FeatureId,
  type TestResult,
} from "./FeatureCard";
import { AudioTest } from "./features/AudioTest";
import { BiometricsTest } from "./features/BiometricsTest";
import { CalendarTest } from "./features/CalendarTest";
import { CameraTest } from "./features/CameraTest";
import { ContactsTest } from "./features/ContactsTest";
import { DeepLinksTest } from "./features/DeepLinksTest";
import { FileSystemTest } from "./features/FileSystemTest";
import { HapticsTest } from "./features/HapticsTest";
import { LocationTest } from "./features/LocationTest";
import { MediaLibraryTest } from "./features/MediaLibraryTest";
import { NotificationsTest } from "./features/NotificationsTest";
import { SensorsTest } from "./features/SensorsTest";
import { SharingTest } from "./features/SharingTest";
import { SpeechRecognitionTest } from "./features/SpeechRecognitionTest";
import { StorageTest } from "./features/StorageTest";
import { TextToSpeechTest } from "./features/TextToSpeechTest";

type FeatureItem = {
  id: FeatureId;
  title: string;
  icon: string;
  capability: string;
  render: (controls: FeatureControls) => React.ReactNode;
};

const featureList: FeatureItem[] = [
  {
    id: "audio",
    title: "Audio",
    icon: "🎤",
    capability: "✅ Development Build · 🔒 Microphone · 📱 Device recommended",
    render: (controls) => <AudioTest controls={controls} />,
  },
  {
    id: "camera",
    title: "Camera",
    icon: "📷",
    capability: "✅ Development Build · 🔒 Camera · 📱 Camera/flash hardware",
    render: (controls) => <CameraTest controls={controls} />,
  },
  {
    id: "speech",
    title: "Speech Recognition",
    icon: "🎙️",
    capability: "✅ Development Build · 🔒 Microphone · Android recognition service",
    render: (controls) => <SpeechRecognitionTest controls={controls} />,
  },
  {
    id: "tts",
    title: "Text-to-Speech",
    icon: "🔊",
    capability: "✅ Development Build · No runtime permission · Android pause unsupported",
    render: (controls) => <TextToSpeechTest controls={controls} />,
  },
  {
    id: "location",
    title: "Location / GPS",
    icon: "📍",
    capability: "✅ Development Build · 🔒 Foreground/background location · 📱 GPS recommended",
    render: (controls) => <LocationTest controls={controls} />,
  },
  {
    id: "notifications",
    title: "Notifications",
    icon: "🔔",
    capability: "✅ Development Build · 🔒 Android notification permission",
    render: (controls) => <NotificationsTest controls={controls} />,
  },
  {
    id: "haptics",
    title: "Haptics",
    icon: "📳",
    capability: "✅ Development Build · No runtime permission · 📱 Vibration hardware",
    render: (controls) => <HapticsTest controls={controls} />,
  },
  {
    id: "sensors",
    title: "Sensors",
    icon: "📱",
    capability: "✅ Development Build · No runtime permission · 📱 Sensor hardware",
    render: (controls) => <SensorsTest controls={controls} />,
  },
  {
    id: "storage",
    title: "Local Storage",
    icon: "💾",
    capability: "✅ Development Build · App-private storage · SecureStore uses Android Keystore",
    render: (controls) => <StorageTest controls={controls} />,
  },
  {
    id: "filesystem",
    title: "File System",
    icon: "📁",
    capability: "✅ Development Build · App-private files · No runtime permission",
    render: (controls) => <FileSystemTest controls={controls} />,
  },
  {
    id: "sharing",
    title: "Sharing",
    icon: "📤",
    capability: "✅ Development Build · Android share sheet · Compatible app required for files",
    render: (controls) => <SharingTest controls={controls} />,
  },
  {
    id: "deeplinks",
    title: "Deep Links",
    icon: "🔗",
    capability: "✅ Development Build · edemo:// scheme configured · No runtime permission",
    render: (controls) => <DeepLinksTest controls={controls} />,
  },
  {
    id: "biometrics",
    title: "Biometrics",
    icon: "🔐",
    capability: "✅ Development Build · 🔒 Device authentication prompt · 📱 Enrolled sensor",
    render: (controls) => <BiometricsTest controls={controls} />,
  },
  {
    id: "contacts",
    title: "Contacts",
    icon: "📱",
    capability: "✅ Development Build · 🔒 Read/write contacts · Names stay on-device",
    render: (controls) => <ContactsTest controls={controls} />,
  },
  {
    id: "calendar",
    title: "Calendar",
    icon: "📅",
    capability: "✅ Development Build · 🔒 Calendar access · Writable calendar required",
    render: (controls) => <CalendarTest controls={controls} />,
  },
  {
    id: "media",
    title: "Media Library",
    icon: "🖼️",
    capability: "✅ Development Build · 🔒 Photo access · Android system picker may be used",
    render: (controls) => <MediaLibraryTest controls={controls} />,
  },
];

const initialResults = Object.fromEntries(
  featureList.map(({ id }) => [id, "pending"]),
) as Record<FeatureId, TestResult>;

const resultLabels: Record<TestResult, string> = {
  pending: "⏳",
  passed: "✅",
  failed: "❌",
};

export default function NativeFeaturesPlayground() {
  const [results, setResults] = useState(initialResults);
  const updateResult = useCallback((id: FeatureId, result: TestResult) => {
    setResults((current) => ({ ...current, [id]: result }));
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          Native Features Playground
        </Text>
        <Text style={styles.subtitle}>
          Test native capabilities with an Expo Development Build. Physical
          Android hardware is recommended; emulator support varies by feature.
        </Text>

        <View style={styles.results}>
          <Text style={styles.sectionTitle}>Test Results</Text>
          <View style={styles.resultsGrid}>
            {featureList.map((feature) => (
              <View key={feature.id} style={styles.resultRow}>
                <Text numberOfLines={1} style={styles.resultName}>
                  {feature.title}
                </Text>
                <Text style={styles.resultValue}>{resultLabels[results[feature.id]]}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Feature Tests</Text>
        {featureList.map((feature) => (
          <FeatureCard
            key={feature.id}
            id={feature.id}
            title={feature.title}
            icon={feature.icon}
            capability={feature.capability}
            onResultChange={updateResult}
          >
            {(controls) => feature.render(controls)}
          </FeatureCard>
        ))}
        <Text style={styles.footer}>
          Permissions are requested only when you run a test. Local test data
          remains on this device unless you explicitly share it.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#f3f6fb",
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  title: {
    color: "#14213d",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 10,
  },
  subtitle: {
    color: "#475569",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
    marginTop: 8,
  },
  results: {
    backgroundColor: "#ffffff",
    borderColor: "#dbe3ef",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 18,
    padding: 13,
  },
  sectionTitle: {
    color: "#172033",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },
  resultsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  resultRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 12,
    paddingVertical: 5,
    width: "50%",
  },
  resultName: {
    color: "#334155",
    flex: 1,
    fontSize: 12,
    paddingRight: 6,
  },
  resultValue: {
    fontSize: 14,
  },
  footer: {
    color: "#64748b",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    textAlign: "center",
  },
});
