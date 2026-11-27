import * as Notifications from "expo-notifications";
import { useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

const channelId = "native-playground-tests";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function NotificationsTest({ controls }: { controls: FeatureControls }) {
  const [scheduledId, setScheduledId] = useState<string | null>(null);

  const requestPermission = async () => {
    try {
      if (await Notifications.getPermissionsAsync().then((permission) => !permission.granted)) {
        const permission = await Notifications.requestPermissionsAsync();
        controls.setPermission(permission.granted ? "Granted" : "Denied");
        controls.report(
          permission.granted ? "passed" : "failed",
          permission.granted ? "Notification permission granted." : "Notification permission was denied.",
        );
        return permission.granted;
      }
      controls.setPermission("Granted");
      return true;
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to request notification permission.");
      return false;
    }
  };

  const sendNow = async () => {
    try {
      if (!(await requestPermission())) return;
      await Notifications.setNotificationChannelAsync(channelId, {
        name: "Playground tests",
        importance: 3,
      });
      await Notifications.scheduleNotificationAsync({
        content: { title: "Native Features Playground", body: "Immediate local notification test." },
        trigger: null,
      });
      controls.report("passed", "Immediate local notification sent.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to send notification.");
    }
  };

  const schedule = async () => {
    try {
      if (!(await requestPermission())) return;
      await Notifications.setNotificationChannelAsync(channelId, {
        name: "Playground tests",
        importance: 3,
      });
      if (scheduledId) {
        await Notifications.cancelScheduledNotificationAsync(scheduledId);
      }
      const id = await Notifications.scheduleNotificationAsync({
        content: { title: "Scheduled test", body: "This local notification was scheduled for five seconds later." },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId,
        },
      });
      setScheduledId(id);
      controls.report("passed", `Scheduled local notification (${id}).`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to schedule notification.");
    }
  };

  const cancel = async () => {
    if (!scheduledId) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(scheduledId);
      setScheduledId(null);
      controls.report("passed", "Scheduled notification cancelled.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to cancel notification.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Scheduled test: {scheduledId ? "Active" : "None"}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Send now" onPress={sendNow} />
        <TestButton title="Schedule (5 sec)" variant="secondary" onPress={schedule} />
        <TestButton
          title="Cancel scheduled"
          variant="danger"
          disabled={!scheduledId}
          onPress={cancel}
        />
      </View>
    </View>
  );
}
