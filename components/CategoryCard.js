
import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function CategoryCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.iconBox}>
        <Ionicons name={item.icon} size={27} color="#A47757" />
      </View>
      <Text style={styles.name}>{item.name}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { width: "31%", alignItems: "center", marginBottom: 22 },
  iconBox: {
    width: 67, height: 67, borderRadius: 21,
    backgroundColor: "#F0E8DF",
    justifyContent: "center", alignItems: "center",
  },
  name: {
    fontSize: 11, color: "#342A26",
    textAlign: "center", marginTop: 8,
  },
});
