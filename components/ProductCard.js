
import React, { useRef } from "react";
import {
  View, Text, Image, StyleSheet, TouchableOpacity, Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useApp } from "../context/AppContext";
import { isOutOfStock } from "../utils/catalogVisibility";

export default function ProductCard({ product }) {
  const { wishlist = [], toggleWishlist } = useApp();

  const scale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  const isLiked = wishlist.some(
    (item) => String(item) === String(product.id)
  );

  const outOfStock = isOutOfStock(product);
  const sellerId = product.sellerId || product.brandId;
  const sellerName = product.seller || "Local Seller";

  const openProduct = () => router.push(`/product/${product.id}`);

  const openBrand = () => {
    if (sellerId) router.push(`/seller/${sellerId}`);
  };

  const animatePress = (toValue) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 20,
      bounciness: 12,
    }).start();
  };

  const handleWishlist = () => {
    Animated.sequence([
      Animated.timing(heartScale, {
        toValue: 1.6,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(heartScale, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    toggleWishlist(product.id);
  };

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => animatePress(0.97)}
        onPressOut={() => animatePress(1)}
        onPress={openProduct}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
          />

          <TouchableOpacity
            style={styles.heartButton}
            onPress={handleWishlist}
            activeOpacity={0.8}
          >
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={21}
                color={isLiked ? "#C66F76" : "#342A26"}
              />
            </Animated.View>
          </TouchableOpacity>

          {outOfStock ? (
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>Out of Stock</Text>
            </View>
          ) : product.condition ? (
            <View style={styles.conditionBadge}>
              <Text style={styles.conditionText}>{product.condition}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.details}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.brandButton}
        onPress={openBrand}
        disabled={!sellerId}
        activeOpacity={0.7}
      >
        <Ionicons name="storefront-outline" size={13} color="#78836A" />
        <Text style={styles.seller} numberOfLines={1}>{sellerName}</Text>
        <Ionicons name="chevron-forward" size={12} color="#8A817B" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 165,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 15,
    elevation: 3,
    shadowColor: "#342A26",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  imageContainer: {
    height: 165,
    position: "relative",
    backgroundColor: "#E9DCCB",
  },
  image: { width: "100%", height: "100%" },
  heartButton: {
    position: "absolute",
    top: 9,
    right: 9,
    backgroundColor: "#FFFFFF",
    width: 35,
    height: 35,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  conditionBadge: {
    position: "absolute",
    bottom: 9,
    left: 9,
    backgroundColor: "#78836A",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  conditionText: { color: "#FFFFFF", fontSize: 10, fontWeight: "600" },
  stockBadge: {
    position: "absolute",
    bottom: 9,
    left: 9,
    backgroundColor: "#A64D4D",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  stockText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  details: { paddingHorizontal: 11, paddingTop: 11, paddingBottom: 5 },
  name: { fontSize: 14, fontWeight: "600", color: "#342A26" },
  brandButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingBottom: 11,
    paddingTop: 3,
    gap: 5,
  },
  seller: { flex: 1, fontSize: 11, color: "#78836A", fontWeight: "600" },
});
