# Native Features Playground

A TypeScript Expo app for testing common native device capabilities, primarily
on a physical Android device. Native modules should be tested in an Expo
Development Build rather than Expo Go.

## Installed packages

- `expo-audio` for microphone recording and playback
- `expo-camera` for camera preview, photos, and flash controls
- `expo-speech-recognition` for native speech-to-text
- `expo-speech` for text-to-speech
- `expo-dev-client` for running native development builds; `expo-asset` is a
  required peer for `expo-audio`
- `expo-location` for foreground and background location permissions/GPS
- `expo-notifications` for local notifications
- `expo-haptics` and `expo-sensors` for vibration, accelerometer, and gyroscope
- `@react-native-async-storage/async-storage` and `expo-secure-store` for local
  and encrypted storage
- `expo-file-system` for app-private files
- `expo-sharing` for the native share sheet
- `expo-linking` for the `edemo://` URL scheme
- `expo-local-authentication` for biometric availability and authentication
- `expo-contacts` and `expo-calendar` for on-device contacts and calendar tests
- `expo-image-picker` and `expo-media-library` for selecting and saving photos

## Permissions

The Expo config plugins declare Android permissions and permission descriptions.
At runtime, the app requests access when a test needs it:

- Microphone, camera, foreground/background location
- Notification permission on supported Android versions
- Contacts read/write and calendar read/write
- Photo library read/save access
- Biometrics use the Android system authentication prompt; there is no separate
  runtime permission request
- Haptics, sensors, local storage, app-private files, sharing, and deep links do
  not require runtime permissions

Background location is configured in `app.json`, but this playground only checks
the permission—it does not start a background tracking task.

## Development build

Build and install the Android development client after installing native
dependencies or changing `app.json`:

```bash
npx expo run:android
```

Then start Metro for the development client:

```bash
npx expo start --dev-client
```

Use a physical device for camera, flash, speech recognition, biometrics, GPS,
haptics, and sensor checks. An emulator or missing Android service may not
provide those capabilities.

## Android-specific notes

- `expo-speech-recognition` requires an installed/enabled Android speech
  recognition service. Recognition may require network access unless an offline
  language model is installed.
- Android 11 and later may require selecting **Allow all the time** in system
  settings when granting background location.
- Background location access alone does not run tracking; a foreground service
  and a registered background task are needed for continuous updates.
- Text-to-speech pause/resume is not available on Android through `expo-speech`.
- Camera flash, biometrics, vibration, GPS accuracy, and individual sensors
  depend on the physical device.
- Calendar event creation needs an editable calendar/account. The test contact
  and event are saved locally to the device.
- Android's system photo picker can allow selection without broad photo access;
  saving a picked photo to the media library requires the relevant permission.
- Local test files are stored in the app's private directory. Uninstalling the
  app removes these files and ordinary app storage.
