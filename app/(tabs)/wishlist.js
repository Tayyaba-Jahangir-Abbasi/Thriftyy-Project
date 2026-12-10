
import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { products } from "../../data/products";
import { useApp } from "../../context/AppContext";
import ProductCard from "../../components/ProductCard";

export default function WishlistScreen() {
  const { wishlist, sellerProducts, sellerBrands } = useApp();

  const allProducts = [...products, ...sellerProducts];

  const saved = allProducts.filter((item) => {
    const isSaved = wishlist.some(
      (id) => String(id) === String(item.id)
    );

    if (!isSaved) return false;

    if (item.isSellerProduct) {
      const brand = sellerBrands.find(
        (brandItem) =>
          String(brandItem.id) ===
          String(item.sellerId || item.brandId)
      );

      const productStatus = String(
        item.status || "published"
      ).toLowerCase();

      const isAllowedStatus =
        productStatus === "published" ||
        productStatus === "out_of_stock" ||
        productStatus === "out of stock";

      if (!isAllowedStatus || !brand || brand.status !== "published") {
        return false;
      }
    }

    return true;
  });

  return (
    <ScrollView
      style={styles.screen}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <Text style={styles.title}>My Wishlist ♡</Text>
        <Text style={styles.sub}>
          Your favourite finds in one place
        </Text>

        {saved.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emoji}>♡</Text>
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.sub}>
              Tap the heart on a product to save it.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {saved.map((item) => (
              <ProductCard
                key={String(item.id)}
                product={item}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF7F2",
  },
  container: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#342A26",
  },
  sub: {
    color: "#91857C",
    marginTop: 6,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 25,
  },
  empty: {
    alignItems: "center",
    marginTop: 110,
  },
  emoji: {
    fontSize: 65,
    color: "#C99A91",
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#342A26",
    marginTop: 15,
  },
});
