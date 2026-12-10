
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 23, marginBottom: 14 },
  title: { fontSize: 20, fontWeight: "700", color: "#342A26" },
  subtitle: { fontSize: 12, color: "#91857C", marginTop: 4 },
});
