import * as Contacts from "expo-contacts";
import { useState } from "react";
import { Text, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

export function ContactsTest({ controls }: { controls: FeatureControls }) {
  const [names, setNames] = useState<string[]>([]);

  const readContacts = async () => {
    try {
      const permission = await Contacts.requestPermissionsAsync();
      controls.setPermission(`Contacts: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Contacts permission was denied.");
        return;
      }
      const result = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name],
        pageSize: 5,
      });
      const contactNames = result.data.map((contact) => contact.name).filter(Boolean);
      setNames(contactNames);
      controls.report("passed", `Read ${result.data.length} contact(s). Names stay on this device.`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to read contacts.");
    }
  };

  const createContact = async () => {
    try {
      const permission = await Contacts.requestPermissionsAsync();
      controls.setPermission(`Contacts: ${permission.granted ? "Granted" : "Denied"}`);
      if (!permission.granted) {
        controls.report("failed", "Contacts permission was denied.");
        return;
      }
      const containerId = await Contacts.getDefaultContainerIdAsync();
      const id = await Contacts.addContactAsync(
        {
          contactType: Contacts.ContactTypes.Person,
          name: "Expo Playground Test",
          firstName: "Expo Playground",
          lastName: "Test",
        },
        containerId,
      );
      controls.report("passed", `Created the on-device test contact (ID: ${id}).`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to create contact.");
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>Only contact names are displayed; no contact data is uploaded.</Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Request permission & read" onPress={readContacts} />
        <TestButton title="Create test contact" variant="secondary" onPress={createContact} />
      </View>
      {names.map((name, index) => (
        <Text key={`${name}-${index}`} style={controlStyles.bodyText}>{name}</Text>
      ))}
      {names.length === 0 ? <Text style={controlStyles.bodyText}>No contacts loaded.</Text> : null}
    </View>
  );
}
