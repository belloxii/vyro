import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>VYRO<Text style={styles.dot}>.</Text></Text>
      <Text style={styles.kicker}>THE CREATIVE WORLD, REIMAGINED</Text>
      <Text style={styles.title}>Your imagination.{"\n"}<Text style={styles.accent}>Without limits.</Text></Text>
      <Text style={styles.copy}>Create, remix and discover extraordinary AI-powered images and videos. A new creative world is taking shape.</Text>
      <Text style={styles.note}>CREATE. REMIX. DISCOVER.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#090a0e", paddingHorizontal: 28, justifyContent: "center" },
  logo: { color: "#f4f3ef", fontSize: 26, fontWeight: "800", letterSpacing: -1.5, marginBottom: 70 },
  dot: { color: "#c7ff5e" },
  kicker: { color: "#999ba8", fontSize: 10, letterSpacing: 2, marginBottom: 24 },
  title: { color: "#f4f3ef", fontSize: 52, lineHeight: 57, fontWeight: "800", letterSpacing: -3 },
  accent: { color: "#c7ff5e" },
  copy: { color: "#a9aab4", fontSize: 15, lineHeight: 25, marginTop: 24, maxWidth: 340 },
  note: { color: "#999ba8", fontSize: 10, letterSpacing: 2, marginTop: 64 }
});
