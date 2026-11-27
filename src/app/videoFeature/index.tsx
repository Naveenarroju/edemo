import {
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
  type CameraType,
} from 'expo-camera';
import { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type CaptureMode = 'photo' | 'video';
type Capture = {
  kind: CaptureMode;
  uri: string;
};

export default function VideoFeature() {
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [mode, setMode] = useState<CaptureMode>('photo');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [lastCapture, setLastCapture] = useState<Capture | null>(null);

  const showPermissionAlert = (permissionName: string) => {
    Alert.alert(
      `${permissionName} permission required`,
      `Allow ${permissionName.toLowerCase()} access in Settings to use this feature.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => void Linking.openSettings() },
      ],
    );
  };

  const ensureCameraPermission = async () => {
    const permission = cameraPermission?.granted
      ? cameraPermission
      : await requestCameraPermission();

    if (!permission.granted) {
      if (!permission.canAskAgain) {
        showPermissionAlert('Camera');
      }
      return false;
    }

    return true;
  };

  const ensureMicrophonePermission = async () => {
    const permission = microphonePermission?.granted
      ? microphonePermission
      : await requestMicrophonePermission();

    if (!permission.granted) {
      if (!permission.canAskAgain) {
        showPermissionAlert('Microphone');
      }
      return false;
    }

    return true;
  };

  const handleCapture = async () => {
    const camera = cameraRef.current;
    if (!camera || !isCameraReady || isBusy) {
      return;
    }

    if (mode === 'video' && isRecording) {
      camera.stopRecording();
      setIsRecording(false);
      return;
    }

    setIsBusy(true);
    try {
      if (!(await ensureCameraPermission())) {
        return;
      }

      if (mode === 'photo') {
        const photo = await camera.takePictureAsync();
        if (photo) {
          setLastCapture({ kind: 'photo', uri: photo.uri });
        }
        return;
      }

      if (!(await ensureMicrophonePermission())) {
        return;
      }

      const recording = camera.recordAsync();
      setIsRecording(true);
      void recording
        .then((video) => {
          if (video) {
            setLastCapture({ kind: 'video', uri: video.uri });
          }
        })
        .catch((error: unknown) => {
          Alert.alert(
            'Video recording error',
            error instanceof Error ? error.message : 'Unable to record video.',
          );
        })
        .finally(() => setIsRecording(false));
    } catch (error) {
      Alert.alert(
        mode === 'photo' ? 'Photo capture error' : 'Video recording error',
        error instanceof Error ? error.message : 'Unable to capture media.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleFlipCamera = () => {
    setIsCameraReady(false);
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  if (!cameraPermission) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.message}>Checking camera permission...</Text>
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.heading}>Camera access needed</Text>
        <Text style={styles.message}>
          Allow camera access to take photos and record videos.
        </Text>
        <Pressable
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={async () => {
            const permission = await requestCameraPermission();
            if (!permission.granted && !permission.canAskAgain) {
              showPermissionAlert('Camera');
            }
          }}
        >
          <Text style={styles.buttonText}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Video Feature
      </Text>

      <View style={styles.modeSelector}>
        {(['photo', 'video'] as const).map((captureMode) => (
          <Pressable
            key={captureMode}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === captureMode }}
            disabled={isRecording || isBusy}
            onPress={() => {
              setIsCameraReady(false);
              setMode(captureMode);
            }}
            style={[
              styles.modeButton,
              mode === captureMode && styles.selectedModeButton,
            ]}
          >
            <Text
              style={[
                styles.modeButtonText,
                mode === captureMode && styles.selectedModeButtonText,
              ]}
            >
              {captureMode === 'photo' ? 'Photo' : 'Video'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.previewContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          mode={mode === 'photo' ? 'picture' : 'video'}
          onCameraReady={() => setIsCameraReady(true)}
          onMountError={({ message }) => {
            Alert.alert('Camera error', message);
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Switch camera"
          disabled={isRecording || isBusy}
          onPress={handleFlipCamera}
          style={styles.flipButton}
        >
          <Text style={styles.flipButtonText}>Flip</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !isCameraReady || isBusy }}
        disabled={!isCameraReady || isBusy}
        onPress={handleCapture}
        style={[
          styles.captureButton,
          isRecording && styles.recordingButton,
          (!isCameraReady || isBusy) && styles.disabledButton,
        ]}
      >
        <Text style={styles.buttonText}>
          {isBusy
            ? 'Please wait...'
            : isRecording
              ? 'Stop Recording'
              : mode === 'photo'
                ? 'Take Photo'
                : 'Start Recording'}
        </Text>
      </Pressable>

      <View style={styles.resultContainer}>
        <Text style={styles.resultTitle}>
          {isRecording
            ? 'Recording video...'
            : lastCapture
              ? `Latest ${lastCapture.kind} saved to app cache`
              : 'Your latest capture will appear here'}
        </Text>
        {lastCapture?.kind === 'photo' ? (
          <Image
            accessibilityLabel="Most recently captured photo"
            source={{ uri: lastCapture.uri }}
            style={styles.photoPreview}
          />
        ) : lastCapture ? (
          <Text numberOfLines={2} style={styles.captureUri}>
            {lastCapture.uri}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: 16,
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  heading: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  message: {
    color: '#4b5563',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  modeSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modeButton: {
    borderRadius: 20,
    marginHorizontal: 6,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  selectedModeButton: {
    backgroundColor: '#1d4ed8',
  },
  modeButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },
  selectedModeButtonText: {
    color: '#ffffff',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#111827',
    marginHorizontal: 16,
    maxHeight: 440,
    minHeight: 240,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  flipButton: {
    position: 'absolute',
    right: 12,
    top: 12,
    backgroundColor: '#00000099',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  flipButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  captureButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 10,
    marginVertical: 16,
    minWidth: 180,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  recordingButton: {
    backgroundColor: '#dc2626',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    alignItems: 'center',
    minHeight: 96,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  resultTitle: {
    color: '#374151',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  photoPreview: {
    borderRadius: 8,
    height: 88,
    width: 120,
  },
  captureUri: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'center',
  },
});
