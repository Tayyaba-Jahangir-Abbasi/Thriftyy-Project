
import React from "react";
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { products } from "../../data/products";
import { brands } from "../../data/brands";
import ProductCard from "../../components/ProductCard";
import { useApp } from "../../context/AppContext";
import {
  mergeById, isVisibleBrand, isVisibleProduct,
} from "../../utils/catalogVisibility";

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams();
  const { sellerProducts = [], sellerBrands = [] } = useApp();

  let categoryName = String(
    Array.isArray(slug) ? slug[0] : slug || ""
  );

  try {
    categoryName = decodeURIComponent(categoryName);
  } catch {}

  const allBrands = mergeById(sellerBrands, brands);
  const visibleBrands = allBrands.filter(isVisibleBrand);

  const allProducts = mergeById(sellerProducts, products);
  const visibleProducts = allProducts.filter((product) =>
    isVisibleProduct(product, allBrands)
  );

  const categoryProducts = visibleProducts.filter(
    (item) =>
      String(item.category || "").toLowerCase() === categoryName.toLowerCase()
  );

  const categoryBrands = visibleBrands.filter(
    (brand) =>
      String(brand.category || "").toLowerCase() === categoryName.toLowerCase()
  );

  const brandGroups = categoryBrands
    .map((brand) => {
      const brandProducts = categoryProducts.filter(
        (product) =>
          String(product.sellerId || product.brandId || "") === String(brand.id)
      );

      return { brand, products: brandProducts };
    })
    .filter((group) => group.products.length > 0);

  const assignedProductIds = brandGroups.flatMap(
    (group) => group.products.map((product) => String(product.id))
  );

  const unassignedProducts = categoryProducts.filter(
    (product) => !assignedProductIds.includes(String(product.id))
  );

  const renderProductRows = (items) => {
    const rows = [];

    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }

    return rows.map((row, index) => (
      <View style={styles.productRow} key={`row-${index}`}>
        {row.map((product) => (
          <View style={styles.productWrapper} key={String(product.id)}>
            <ProductCard product={product} />
          </View>
        ))}
        {row.length === 1 ? <View style={styles.productWrapper} /> : null}
      </View>
    ));
  };

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={21} color="#342A26" />
          </TouchableOpacity>
          <Text style={styles.title}>{categoryName}</Text>
          <Text style={styles.subtitle}>
            {categoryProducts.length} products available
          </Text>
        </View>

        {categoryProducts.length > 0 ? (
          <>
            {brandGroups.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Explore Brands</Text>
                <Text style={styles.sectionSubtitle}>
                  Discover stores in {categoryName}
                </Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandList}>
                  {brandGroups.map(({ brand, products: brandItems }) => (
                    <TouchableOpacity
                      key={String(brand.id)}
                      style={styles.brandCard}
                      activeOpacity={0.85}
                      onPress={() => router.push(`/seller/${brand.id}`)}
                    >
                      <Image
                        source={{ uri: brand.image || brand.coverImage || brand.logo }}
                        style={styles.brandImage}
                      />
                      <View style={styles.brandInfo}>
                        <Text style={styles.brandName} numberOfLines={1}>{brand.name}</Text>
                        <Text style={styles.brandCount}>{brandItems.length} products</Text>
                        <View style={styles.visitRow}>
                          <Text style={styles.visitText}>Visit Brand</Text>
                          <Ionicons name="arrow-forward" size={13} color="#78836A" />
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Shop {categoryName}</Text>

              {brandGroups.map(({ brand, products: brandItems }) => (
                <View key={String(brand.id)} style={styles.brandProductSection}>
                  <TouchableOpacity
                    style={styles.brandHeading}
                    onPress={() => router.push(`/seller/${brand.id}`)}
                    activeOpacity={0.7}
                  >
                    <View>
                      <Text style={styles.groupBrandName}>{brand.name}</Text>
                      <Text style={styles.groupBrandSubtitle}>
                        {brandItems.length} products
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#78836A" />
                  </TouchableOpacity>
                  {renderProductRows(brandItems)}
                </View>
              ))}

              {unassignedProducts.length > 0 && (
                <View style={styles.unassignedSection}>
                  <Text style={styles.groupBrandName}>Products without a linked brand</Text>
                  <Text style={styles.sectionSubtitle}>
                    These products need a brand connection.
                  </Text>
                  {renderProductRows(unassignedProducts)}
                </View>
              )}
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Ionicons name="storefront-outline" size={48} color="#C99A91" />
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.subtitle}>
              New products in this category will appear here.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF7F2" },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  backButton: { width: 40, height: 40, borderRadius: 13, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", marginBottom: 18 },
  title: { fontSize: 25, fontWeight: "800", color: "#342A26" },
  subtitle: { color: "#8A8079", marginTop: 6, fontSize: 13 },
  section: { marginTop: 12, marginBottom: 15 },
  sectionTitle: { fontSize: 20, fontWeight: "800", color: "#342A26", paddingHorizontal: 18 },
  sectionSubtitle: { color: "#8A8079", fontSize: 12, marginTop: 5, paddingHorizontal: 18 },
  brandList: { paddingHorizontal: 15, paddingTop: 14, paddingBottom: 8, gap: 12 },
  brandCard: { width: 175, backgroundColor: "#FFFFFF", borderRadius: 15, overflow: "hidden", elevation: 2 },
  brandImage: { width: "100%", height: 105, backgroundColor: "#E9DCCB" },
  brandInfo: { padding: 11 },
  brandName: { fontSize: 14, fontWeight: "700", color: "#342A26" },
  brandCount: { fontSize: 11, color: "#8A8079", marginTop: 4 },
  visitRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 9 },
  visitText: { fontSize: 11, fontWeight: "700", color: "#78836A" },
  brandProductSection: { marginTop: 20 },
  brandHeading: { marginHorizontal: 18, marginBottom: 12, paddingVertical: 11, paddingHorizontal: 13, backgroundColor: "#EDE5DA", borderRadius: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  groupBrandName: { fontSize: 16, fontWeight: "700", color: "#342A26" },
  groupBrandSubtitle: { fontSize: 11, color: "#8A8079", marginTop: 3 },
  productRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 12 },
  productWrapper: { width: 165 },
  unassignedSection: { marginTop: 20, marginHorizontal: 18 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 25, marginTop: 100 },
  emptyTitle: { fontSize: 19, fontWeight: "700", color: "#342A26", marginTop: 12 },
});
