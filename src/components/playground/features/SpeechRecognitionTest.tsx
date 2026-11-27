import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function SpeechRecognitionTest({ controls }: { controls: FeatureControls }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const listeningRef = useRef(false);

  useSpeechRecognitionEvent("start", () => {
    setListening(true);
    listeningRef.current = true;
    controls.report("passed", "Listening for speech.");
  });
  useSpeechRecognitionEvent("end", () => {
    setListening(false);
    listeningRef.current = false;
  });
  useSpeechRecognitionEvent("result", (event) => {
    const text = event.results[0]?.transcript ?? "";
    if (text) {
      setTranscript(text);
      controls.report("passed", `Recognized: ${text}`);
    }
  });
  useSpeechRecognitionEvent("error", (event) => {
    setListening(false);
    listeningRef.current = false;
    controls.report("failed", `Speech recognition error (${event.error}): ${event.message}`);
  });

  useEffect(
    () => () => {
      if (listeningRef.current) {
        ExpoSpeechRecognitionModule.stop();
      }
    },
    [],
  );

  const start = async () => {
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      controls.setPermission(`Microphone: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Microphone permission was denied.");
        return;
      }
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        throw new Error("No speech recognition service is available. Install or enable a voice recognition service on this device.");
      }
      setTranscript("");
      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        continuous: false,
      });
    } catch (error) {
      setListening(false);
      controls.report("failed", error instanceof Error ? error.message : "Unable to start speech recognition.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Recognition: {listening ? "Listening" : "Stopped"}
      </Text>
      <Text style={controlStyles.bodyText}>
        Transcript: {transcript || "Speak after starting recognition."}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Start speech" disabled={listening} onPress={start} />
        <TestButton
          title="Stop speech"
          variant="secondary"
          disabled={!listening}
          onPress={() => ExpoSpeechRecognitionModule.stop()}
        />
      </View>
    </View>
  );
}
