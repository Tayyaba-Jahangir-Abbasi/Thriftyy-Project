
import React from "react";
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { brands } from "../../data/brands";
import { products } from "../../data/products";
import ProductCard from "../../components/ProductCard";
import { useApp } from "../../context/AppContext";
import {
  mergeById, isVisibleBrand, isVisibleProduct,
} from "../../utils/catalogVisibility";

export default function BrandProfileScreen() {
  const { id } = useLocalSearchParams();
  const { sellerBrands = [], sellerProducts = [] } = useApp();

  const allBrands = mergeById(sellerBrands, brands);
  const allProducts = mergeById(sellerProducts, products);

  const brand = allBrands.find(
    (item) => String(item.id) === String(id)
  );

  const brandIsVisible = brand && isVisibleBrand(brand);

  const brandProducts = allProducts.filter(
    (product) =>
      String(product.sellerId || product.brandId || "") === String(id) &&
      isVisibleProduct(product, allBrands)
  );

  if (!brand || !brandIsVisible) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundTitle}>Brand not found</Text>
        <TouchableOpacity onPress={() => router.push("/brands")}>
          <Text style={styles.backText}>Explore other brands</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.coverContainer}>
        <Image source={{ uri: brand.image }} style={styles.coverImage} />
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={23} color="#342A26" />
        </TouchableOpacity>
      </View>

      <View style={styles.profileSection}>
        <Image source={{ uri: brand.logo }} style={styles.brandLogo} />
        <Text style={styles.brandName}>{brand.name}</Text>
        <Text style={styles.category}>{brand.category}</Text>
        <Text style={styles.tagline}>{brand.tagline}</Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color="#78836A" />
          <Text style={styles.location}>{brand.location}</Text>
        </View>

        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About the Brand</Text>
          <Text style={styles.description}>{brand.description}</Text>
        </View>

        <View style={styles.collectionHeader}>
          <View>
            <Text style={styles.collectionTitle}>Our Collection</Text>
            <Text style={styles.collectionSubtitle}>
              Explore products from {brand.name}
            </Text>
          </View>
          <Text style={styles.count}>{brandProducts.length} items</Text>
        </View>

        {brandProducts.length > 0 ? (
          <View style={styles.productGrid}>
            {brandProducts.map((product) => (
              <View key={String(product.id)} style={styles.productItem}>
                <ProductCard product={product} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="bag-outline" size={35} color="#A69B91" />
            <Text style={styles.emptyText}>
              No products have been added to this brand yet.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF7F2" },
  coverContainer: { height: 230, backgroundColor: "#E9DCCB" },
  coverImage: { width: "100%", height: "100%" },
  backButton: { position: "absolute", top: 52, left: 18, width: 42, height: 42, borderRadius: 22, backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center" },
  profileSection: { paddingHorizontal: 18, paddingBottom: 35 },
  brandLogo: { width: 90, height: 90, borderRadius: 48, borderWidth: 4, borderColor: "#FAF7F2", marginTop: -45, backgroundColor: "#E9DCCB" },
  brandName: { fontSize: 25, fontWeight: "800", color: "#342A26", marginTop: 10 },
  category: { fontSize: 12, color: "#78836A", fontWeight: "700", marginTop: 5 },
  tagline: { fontSize: 13, color: "#8A8179", marginTop: 8 },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  location: { fontSize: 12, color: "#8A8179", marginLeft: 5 },
  aboutCard: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 16, marginTop: 22 },
  aboutTitle: { fontSize: 16, fontWeight: "700", color: "#342A26" },
  description: { fontSize: 12, lineHeight: 19, color: "#81766E", marginTop: 8 },
  collectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 28, marginBottom: 16 },
  collectionTitle: { fontSize: 20, fontWeight: "800", color: "#342A26" },
  collectionSubtitle: { fontSize: 11, color: "#8A8179", marginTop: 4 },
  count: { fontSize: 11, color: "#78836A", fontWeight: "700" },
  productGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 16 },
  productItem: { width: "48%" },
  emptyBox: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 30, alignItems: "center" },
  emptyText: { color: "#8A8179", fontSize: 12, textAlign: "center", marginTop: 12 },
  notFound: { flex: 1, backgroundColor: "#FAF7F2", justifyContent: "center", alignItems: "center" },
  notFoundTitle: { color: "#342A26", fontSize: 20, fontWeight: "700" },
  backText: { color: "#78836A", marginTop: 12, fontWeight: "700" },
});
