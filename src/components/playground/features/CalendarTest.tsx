import * as Calendar from "expo-calendar/legacy";
import { useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function CalendarTest({ controls }: { controls: FeatureControls }) {
  const [calendarNames, setCalendarNames] = useState<string[]>([]);
  const [eventId, setEventId] = useState<string | null>(null);

  const requestPermission = async () => {
    const permission = await Calendar.requestPermissionsAsync();
    controls.setPermission(`Calendar: ${permission.granted ? "Granted" : "Denied"}`);
    return permission.granted;
  };

  const readCalendars = async () => {
    try {
      if (!(await requestPermission())) {
        controls.report("failed", "Calendar permission was denied.");
        return;
      }
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      setCalendarNames(calendars.map((calendar) => calendar.title));
      controls.report(
        "passed",
        calendars.length ? `Read ${calendars.length} calendar(s).` : "Permission granted; no calendars are available.",
      );
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to read calendars.");
    }
  };

  const createEvent = async () => {
    try {
      if (!(await requestPermission())) {
        controls.report("failed", "Calendar permission was denied.");
        return;
      }
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const writableCalendar = calendars.find((calendar) => calendar.allowsModifications);
      if (!writableCalendar) {
        throw new Error("No writable calendar is available. Add or enable a local calendar on the device.");
      }
      const startDate = new Date(Date.now() + 60_000);
      const createdId = await Calendar.createEventAsync(writableCalendar.id, {
        title: "Expo Playground Test Event",
        startDate,
        endDate: new Date(startDate.getTime() + 30 * 60_000),
        notes: "Created by the native features playground.",
      });
      setEventId(createdId);
      controls.report("passed", `Created test event in "${writableCalendar.title}" (ID: ${createdId}).`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to create calendar event.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>
        Calendars: {calendarNames.length ? calendarNames.join(", ") : "Not loaded"}
      </Text>
      <Text style={controlStyles.bodyText}>
        Created event: {eventId ?? "None"}
      </Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Request permission & read" onPress={readCalendars} />
        <TestButton title="Create test event" variant="secondary" onPress={createEvent} />
      </View>
    </View>
  );
}
