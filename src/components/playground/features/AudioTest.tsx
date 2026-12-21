import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function AudioTest({ controls }: { controls: FeatureControls }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    isRecordingRef.current = recorderState.isRecording;
  }, [recorderState.isRecording]);
  useEffect(
    () => () => {
      if (isRecordingRef.current) {
        void recorder.stop().catch((error: unknown) => {
          console.error("Unable to stop audio recording after closing its test card.", error);
        });
      }
    },
    [recorder],
  );

  const toggleRecording = async () => {
    setBusy(true);
    try {
      if (recorderState.isRecording) {
        await recorder.stop();
        const uri = recorder.uri;
        if (!uri) {
          throw new Error("Recording stopped, but no file URI was returned.");
        }
        setRecordingUri(uri);
        player.replace(uri);
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        controls.setPermission("Microphone: Granted");
        controls.report("passed", `Recording saved: ${uri}`);
        return;
      }

      const permission = await AudioModule.requestRecordingPermissionsAsync();
      controls.setPermission(`Microphone: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Microphone permission was denied.");
        return;
      }
      player.pause();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecordingUri(null);
      controls.report("passed", "Recording in progress.");
    } catch (error) {
      controls.report(
        "failed",
        error instanceof Error ? error.message : "Unable to record audio.",
      );
    } finally {
      setBusy(false);
    }
  };

  const togglePlayback = async () => {
    if (!recordingUri) {
      controls.report("failed", "Record audio before trying playback.");
      return;
    }
    try {
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (playerStatus.playing) {
        player.pause();
        controls.report("passed", "Playback paused.");
      } else {
        if (playerStatus.duration > 0 && playerStatus.currentTime >= playerStatus.duration) {
          await player.seekTo(0);
        }
        player.play();
        controls.report("passed", "Playing the recorded audio.");
      }
    } catch (error) {
      controls.report(
        "failed",
        error instanceof Error ? error.message : "Unable to play the recording.",
      );
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Recording: {recorderState.isRecording ? "In progress" : recordingUri ? "Ready" : "Not started"}
        {" · "}Playback: {playerStatus.playing ? "Playing" : recordingUri ? "Paused / stopped" : "Unavailable"}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton
          title={recorderState.isRecording ? "Stop recording" : "Start recording"}
          disabled={busy}
          onPress={toggleRecording}
        />
        <TestButton
          title={playerStatus.playing ? "Pause playback" : "Play recording"}
          variant="secondary"
          disabled={busy || !recordingUri || recorderState.isRecording}
          onPress={togglePlayback}
        />
      </View>
    </View>
  );
}
