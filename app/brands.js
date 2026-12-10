
import React from "react";
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { brands } from "../data/brands";
import { useApp } from "../context/AppContext";
import { mergeById, isVisibleBrand } from "../utils/catalogVisibility";

export default function BrandsScreen() {
  const { sellerBrands = [] } = useApp();

  const allBrands = mergeById(sellerBrands, brands);
  const visibleBrands = allBrands.filter(isVisibleBrand);

  const renderBrand = ({ item }) => (
    <TouchableOpacity
      style={styles.brandCard}
      activeOpacity={0.85}
      onPress={() => router.push(`/seller/${item.id}`)}
    >
      <Image source={{ uri: item.image }} style={styles.cover} />
      <View style={styles.brandInfo}>
        <Image source={{ uri: item.logo }} style={styles.logo} />
        <Text style={styles.brandName}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color="#8A8179" />
          <Text style={styles.location}>{item.location}</Text>
        </View>
        <View style={styles.visitRow}>
          <Text style={styles.visitText}>Visit Brand</Text>
          <Ionicons name="arrow-forward" size={15} color="#78836A" />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#342A26" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Local Brands</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.subtitle}>
        Discover small businesses and brands around you.
      </Text>

      <FlatList
        data={visibleBrands}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderBrand}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No brands available right now.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF7F2", paddingTop: 55 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#342A26" },
  subtitle: { fontSize: 13, color: "#8A8179", marginHorizontal: 20, marginTop: 9, marginBottom: 20 },
  list: { paddingHorizontal: 14, paddingBottom: 35 },
  row: { justifyContent: "space-between" },
  brandCard: { width: "48.5%", backgroundColor: "#FFFFFF", borderRadius: 16, overflow: "hidden", marginBottom: 16, elevation: 2 },
  cover: { width: "100%", height: 125, backgroundColor: "#E9DCCB" },
  brandInfo: { padding: 11 },
  logo: { width: 43, height: 43, borderRadius: 22, borderWidth: 2, borderColor: "#FFFFFF", marginTop: -32, marginBottom: 8, backgroundColor: "#E9DCCB" },
  brandName: { fontSize: 14, fontWeight: "700", color: "#342A26" },
  category: { fontSize: 11, color: "#78836A", marginTop: 4 },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  location: { fontSize: 10, color: "#8A8179", marginLeft: 3 },
  visitRow: { flexDirection: "row", alignItems: "center", marginTop: 12, paddingTop: 9, borderTopWidth: 1, borderTopColor: "#F0EBE5" },
  visitText: { color: "#78836A", fontSize: 12, fontWeight: "700", marginRight: 5 },
  emptyText: { textAlign: "center", color: "#8A8179", marginTop: 40 },
});
