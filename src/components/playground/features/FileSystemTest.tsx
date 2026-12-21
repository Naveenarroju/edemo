import { File, Paths } from "expo-file-system";
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { controlStyles, type FeatureControls } from "../FeatureCard";
import { TestButton } from "../TestButton";

const file = new File(Paths.document, "native-features-playground.txt");

export function FileSystemTest({ controls }: { controls: FeatureControls }) {
  const [content, setContent] = useState("Hello from the native file system test.");
  const [readContent, setReadContent] = useState("");

  useEffect(() => controls.setPermission("App-private storage; no runtime permission required"), [controls]);

  const createAndWrite = async () => {
    try {
      if (file.exists) file.delete();
      file.create({ intermediates: true });
      await file.write(content);
      controls.report("passed", `Created and wrote ${file.uri}`);
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to write test file.");
    }
  };

  const read = async () => {
    try {
      if (!file.exists) throw new Error("Create the test file before reading it.");
      setReadContent(await file.text());
      controls.report("passed", "File content read successfully.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to read test file.");
    }
  };

  const remove = async () => {
    try {
      if (!file.exists) throw new Error("The test file does not exist.");
      file.delete();
      setReadContent("");
      controls.report("passed", "Test file deleted.");
    } catch (error) {
      controls.report("failed", error instanceof Error ? error.message : "Unable to delete test file.");
    }
  };

  return (
    <View>
      <TextInput value={content} onChangeText={setContent} style={controlStyles.field} accessibilityLabel="File content" />
      <Text style={controlStyles.bodyText}>URI: {file.uri}</Text>
      <Text style={controlStyles.bodyText}>File exists: {file.exists ? "Yes" : "No"}</Text>
      <View style={controlStyles.buttonRow}>
        <TestButton title="Create / write" onPress={createAndWrite} />
        <TestButton title="Read" variant="secondary" onPress={read} />
        <TestButton title="Delete" variant="danger" onPress={remove} />
      </View>
      {readContent ? <Text style={controlStyles.bodyText}>File content: {readContent}</Text> : null}
    </View>
  );
}
