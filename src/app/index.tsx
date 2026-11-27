import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Native Feature Hub</Text>
      <Link href="/audioFeature" style={styles.button}>
        🎧 Go to Audio Feature
      </Link>
      <Link href="/videoFeature" style={styles.button}>
        📷 Go to Video Feature
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#5b4bdb",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    color: "#ffffff",
    fontWeight: "600",
    overflow: "hidden",
  },
});
