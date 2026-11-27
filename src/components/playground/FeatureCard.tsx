import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export type TestResult = "pending" | "passed" | "failed";
export type FeatureId =
  | "audio"
  | "camera"
  | "speech"
  | "tts"
  | "location"
  | "notifications"
  | "haptics"
  | "sensors"
  | "storage"
  | "filesystem"
  | "sharing"
  | "deeplinks"
  | "biometrics"
  | "contacts"
  | "calendar"
  | "media";

export type FeatureControls = {
  report: (result: Exclude<TestResult, "pending">, message: string) => void;
  setPermission: (status: string) => void;
};

type FeatureCardProps = {
  id: FeatureId;
  title: string;
  icon: string;
  capability: string;
  onResultChange: (id: FeatureId, result: TestResult) => void;
  children: (controls: FeatureControls) => ReactNode;
};

const resultLabels: Record<TestResult, string> = {
  pending: "⏳ Not tested",
  passed: "✅ Works",
  failed: "❌ Failed",
};

export function FeatureCard({
  id,
  title,
  icon,
  capability,
  onResultChange,
  children,
}: FeatureCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [permission, setPermission] = useState("Not requested");
  const [result, setResult] = useState<TestResult>("pending");
  const [message, setMessage] = useState("");

  const report = useCallback<FeatureControls["report"]>(
    (nextResult, nextMessage) => {
      setResult(nextResult);
      setMessage(nextMessage);
      onResultChange(id, nextResult);
    },
    [id, onResultChange],
  );
  const controls = useMemo<FeatureControls>(
    () => ({ setPermission, report }),
    [report],
  );

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={styles.header}
      >
        <View style={styles.headingText}>
          <Text style={styles.title}>
            {icon} {title}
          </Text>
          <Text style={styles.capability}>{capability}</Text>
          <Text style={styles.status}>Permission: {permission}</Text>
          <Text style={styles.status}>Status: {resultLabels[result]}</Text>
        </View>
        <Text style={styles.expandIcon}>{expanded ? "−" : "+"}</Text>
      </Pressable>
      {expanded ? (
        <View style={styles.body}>
          {children(controls)}
          {message ? (
            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.result,
                result === "failed" && styles.error,
              ]}
            >
              {message}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export const controlStyles = StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  button: {
    alignItems: "center",
    backgroundColor: "#2457c5",
    borderRadius: 9,
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  secondaryButton: {
    backgroundColor: "#374151",
  },
  dangerButton: {
    backgroundColor: "#b42318",
  },
  disabledButton: {
    opacity: 0.45,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  field: {
    backgroundColor: "#ffffff",
    borderColor: "#cbd5e1",
    borderRadius: 8,
    borderWidth: 1,
    color: "#111827",
    marginTop: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  bodyText: {
    color: "#334155",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  preview: {
    alignSelf: "stretch",
    backgroundColor: "#111827",
    borderRadius: 10,
    height: 240,
    marginTop: 10,
    overflow: "hidden",
  },
  imagePreview: {
    borderRadius: 10,
    height: 180,
    marginTop: 10,
    width: "100%",
  },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#dbe3ef",
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 13,
  },
  headingText: {
    flex: 1,
  },
  title: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "700",
  },
  capability: {
    color: "#2457c5",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },
  status: {
    color: "#475569",
    fontSize: 12,
    marginTop: 3,
  },
  expandIcon: {
    color: "#2457c5",
    fontSize: 25,
    fontWeight: "500",
    paddingHorizontal: 8,
  },
  body: {
    borderTopColor: "#e5eaf2",
    borderTopWidth: 1,
    padding: 14,
  },
  result: {
    color: "#1d4ed8",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  error: {
    color: "#b42318",
  },
});
