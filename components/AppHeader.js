
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function AppHeader() {
  const router = useRouter();

  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.logo}>thrifty.</Text>
        <Text style={styles.tagline}>Discover. Shop. Reuse.</Text>
      </View>
      <TouchableOpacity onPress={() => router.push("/search")}>
        <Ionicons name="search-outline" size={25} color="#342A26" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 20,
  },
  logo: { fontSize: 29, fontWeight: "800", color: "#A47757" },
  tagline: { fontSize: 11, color: "#91857C" },
});
