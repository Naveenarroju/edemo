# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

3. Run the app on your preferred platform:

    - **Android:**
     - **Using an emulator:**
       1. Start an Android emulator.
       2. Run `npm run start` (or `npx expo start`).
       3. Press `a` in the Expo terminal to open the app.
     - **Using a physical device:**
       1. Enable **Developer options** and **USB debugging** on the device.
       2. Connect the device by USB and approve the debugging prompt.
       3. Run `adb devices` and confirm the device appears as `device` (not `unauthorized`).
       4. If `adb` is unavailable, install Android SDK Platform-Tools.
       5. Run `npm run start` and press `a` in the Expo terminal.
       6. Install Expo Go if prompted.
     
   - **iOS:** `npx expo start --ios` (requires macOS with an iOS simulator, or use Expo Go on an iPhone)
   - **Web:** `npx expo start --web`

   

   Alternatively, run `npx expo start` and choose a platform from the terminal options. You can also open the app in a:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

To reset the initial project and start with a blank app:

1. Open a terminal in the project directory (`d:\edemo`).
2. Run the reset command:

   ```bash
   npm run reset-project
   ```

3. The command moves the starter code to the **example** directory and creates a blank **src/app** directory.
4. Start developing in **src/app**, then run `npx expo start` to launch the app.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
