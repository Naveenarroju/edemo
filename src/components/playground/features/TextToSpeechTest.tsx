import * as Speech from "expo-speech";
import { useEffect, useRef, useState } from "react";
import { Platform, Text, TextInput, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function TextToSpeechTest({ controls }: { controls: FeatureControls }) {
  const [text, setText] = useState("Hello from the native features playground.");
  const [speaking, setSpeaking] = useState(false);
  const speakingRef = useRef(false);

  useEffect(() => controls.setPermission("No runtime permission required"), [controls]);
  useEffect(
    () => () => {
      if (speakingRef.current) {
        void Speech.stop().catch((error: unknown) => {
          console.error("Unable to stop speech after closing its test card.", error);
        });
      }
    },
    [],
  );

  const setSpeechActive = (active: boolean) => {
    speakingRef.current = active;
    setSpeaking(active);
  };

  return (
    <View>
      <TextInput
        accessibilityLabel="Text to speak"
        value={text}
        onChangeText={setText}
        style={controlStyles.field}
        placeholder="Enter text to speak"
      />
      <Text style={controlStyles.bodyText}>
        Speech: {speaking ? "Speaking" : "Idle"}
        {Platform.OS === "android" ? " · Pause/resume is not supported on Android." : ""}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton
          title="Speak"
          disabled={!text.trim()}
          onPress={() => {
            try {
              Speech.speak(text, {
                onStart: () => setSpeechActive(true),
                onDone: () => setSpeechActive(false),
                onStopped: () => setSpeechActive(false),
                onError: (error) => {
                  setSpeechActive(false);
                  controls.report("failed", error.message);
                },
              });
              controls.report("passed", "Text-to-speech started.");
            } catch (error) {
              setSpeechActive(false);
              controls.report("failed", error instanceof Error ? error.message : "Text-to-speech failed.");
            }
          }}
        />
        <TestButton
          title="Stop speech"
          variant="secondary"
          disabled={!speaking}
          onPress={async () => {
            try {
              await Speech.stop();
              setSpeechActive(false);
              controls.report("passed", "Speech stopped.");
            } catch (error) {
              controls.report("failed", error instanceof Error ? error.message : "Unable to stop speech.");
            }
          }}
        />
        {Platform.OS !== "android" ? (
          <>
            <TestButton
              title="Pause"
              variant="secondary"
              disabled={!speaking}
              onPress={() => runSpeechControl(Speech.pause, "Speech paused", controls)}
            />
            <TestButton
              title="Resume"
              variant="secondary"
              onPress={() => runSpeechControl(Speech.resume, "Speech resumed", controls)}
            />
          </>
        ) : null}
      </View>
    </View>
  );
}

async function runSpeechControl(
  action: () => Promise<void>,
  successMessage: string,
  controls: FeatureControls,
) {
  try {
    await action();
    controls.report("passed", successMessage);
  } catch (error) {
    controls.report("failed", error instanceof Error ? error.message : "Speech control failed.");
  }
}
