import {
    AudioModule,
    RecordingPresets,
    setAudioModeAsync,
    useAudioPlayer,
    useAudioPlayerStatus,
    useAudioRecorder,
    useAudioRecorderState,
} from 'expo-audio';
import { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

function formatDuration(durationMillis: number) {
  const totalSeconds = Math.floor(durationMillis / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function AudioFeature() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const playerStatus = useAudioPlayerStatus(player);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [recordedDurationMillis, setRecordedDurationMillis] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const handleRecordPress = async () => {
    setIsBusy(true);

    try {
      if (isRecording) {
        const durationMillis = recorderState.durationMillis;
        await recorder.stop();
        setIsRecording(false);
        const uri = recorder.uri;
        if (!uri) {
          throw new Error('The recording could not be saved.');
        }

        player.replace(uri);
        setRecordingUri(uri);
        setRecordedDurationMillis(durationMillis);
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });
        return;
      }

      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Microphone permission required',
          'Allow microphone access in your device settings to record audio.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ],
        );
        return;
      }

      player.pause();
      setRecordingUri(null);
      setRecordedDurationMillis(0);
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
    } catch (error) {
      Alert.alert(
        'Audio error',
        error instanceof Error ? error.message : 'Unable to record audio.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handlePlaybackPress = async () => {
    if (!recordingUri) {
      return;
    }

    setIsBusy(true);
    try {
      if (playerStatus.playing) {
        player.pause();
        return;
      }

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
      if (
        playerStatus.duration > 0 &&
        playerStatus.currentTime >= playerStatus.duration
      ) {
        await player.seekTo(0);
      }
      player.play();
    } catch (error) {
      Alert.alert(
        'Playback error',
        error instanceof Error ? error.message : 'Unable to play the recording.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const durationMillis = isRecording
    ? recorderState.durationMillis
    : recordedDurationMillis;

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Native Audio Feature
      </Text>
      <Text style={styles.paragraph}>
        Record a voice clip with your microphone, then play it back here.
      </Text>

      <View style={styles.statusCard}>
        <Text style={styles.statusLabel}>
          {isRecording
            ? 'Recording in progress'
            : recordingUri
              ? 'Recording ready'
              : 'No recording yet'}
        </Text>
        <Text style={styles.duration}>{formatDuration(durationMillis)}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isBusy }}
        disabled={isBusy}
        style={({ pressed }) => [
          styles.button,
          styles.recordButton,
          isRecording && styles.stopButton,
          pressed && styles.buttonPressed,
          isBusy && styles.buttonDisabled,
        ]}
        onPress={handleRecordPress}
      >
        <Text style={styles.buttonText}>
          {isBusy ? 'Please wait...' : isRecording ? 'Stop Recording' : 'Record Audio'}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !recordingUri || isRecording || isBusy }}
        disabled={!recordingUri || isRecording || isBusy}
        style={({ pressed }) => [
          styles.button,
          styles.playButton,
          pressed && styles.buttonPressed,
          (!recordingUri || isRecording || isBusy) && styles.buttonDisabled,
        ]}
        onPress={handlePlaybackPress}
      >
        <Text style={styles.buttonText}>
          {playerStatus.playing ? 'Pause Audio' : 'Play Audio'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  heading: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  paragraph: {
    color: '#4b5563',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  statusCard: {
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
  },
  statusLabel: {
    color: '#4b5563',
    fontSize: 14,
    fontWeight: '600',
  },
  duration: {
    color: '#111827',
    fontSize: 32,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
    marginTop: 8,
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  recordButton: {
    backgroundColor: '#dc2626',
  },
  stopButton: {
    backgroundColor: '#991b1b',
  },
  playButton: {
    backgroundColor: '#2563eb',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
