import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

const storageKey = "native-playground-value";
const secureKey = "native-playground-sensitive-value";

export function StorageTest({ controls }: { controls: FeatureControls }) {
  const [value, setValue] = useState("playground sample");
  const [storedValue, setStoredValue] = useState("");
  const [secureValue, setSecureValue] = useState("");
  const [storedSecureValue, setStoredSecureValue] = useState("");

  useEffect(() => {
    controls.setPermission("No runtime permission required");
  }, [controls]);

  const runStorage = async (operation: "save" | "read" | "update" | "delete") => {
    try {
      if (operation === "read") {
        setStoredValue((await AsyncStorage.getItem(storageKey)) ?? "(empty)");
      } else if (operation === "delete") {
        await AsyncStorage.removeItem(storageKey);
        setStoredValue("(deleted)");
      } else {
        await AsyncStorage.setItem(storageKey, value);
        setStoredValue(value);
      }
      controls.report("passed", `Normal storage ${operation} completed.`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : `Normal storage ${operation} failed.`);
    }
  };

  const runSecureStorage = async (operation: "save" | "read" | "delete") => {
    try {
      if (operation === "read") {
        setStoredSecureValue((await SecureStore.getItemAsync(secureKey)) ?? "(empty)");
      } else if (operation === "delete") {
        await SecureStore.deleteItemAsync(secureKey);
        setStoredSecureValue("(deleted)");
      } else {
        await SecureStore.setItemAsync(secureKey, secureValue);
        setStoredSecureValue("Saved securely (value hidden)");
      }
      controls.report("passed", `Secure storage ${operation} completed on this device.`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : `Secure storage ${operation} failed.`);
    }
  };

  return (
    <View>
      <Text style={controlStyles.bodyText}>AsyncStorage test value</Text>
      <TextInput value={value} onChangeText={setValue} style={controlStyles.field} accessibilityLabel="Normal storage value" />
      <View style={controlStyles.buttonRow}>
        <TestButton title="Save" onPress={() => runStorage("save")} />
        <TestButton title="Read" variant="secondary" onPress={() => runStorage("read")} />
        <TestButton title="Update" onPress={() => runStorage("update")} />
        <TestButton title="Delete" variant="danger" onPress={() => runStorage("delete")} />
      </View>
      <Text style={controlStyles.bodyText}>Read value: {storedValue || "Not read"}</Text>
      <Text style={controlStyles.bodyText}>SecureStore test value (saved value is not displayed)</Text>
      <TextInput
        accessibilityLabel="Sensitive value for SecureStore"
        value={secureValue}
        onChangeText={setSecureValue}
        style={controlStyles.field}
        placeholder="Enter a local test secret"
        secureTextEntry
      />
      <View style={controlStyles.buttonRow}>
        <TestButton title="Save securely" onPress={() => runSecureStorage("save")} />
        <TestButton title="Read securely" variant="secondary" onPress={() => runSecureStorage("read")} />
        <TestButton title="Delete securely" variant="danger" onPress={() => runSecureStorage("delete")} />
      </View>
      <Text style={controlStyles.bodyText}>SecureStore result: {storedSecureValue || "Not read"}</Text>
    </View>
  );
}
