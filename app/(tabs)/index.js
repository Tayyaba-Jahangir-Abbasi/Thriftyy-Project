
import React, { useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Dimensions,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { products } from "../../data/products";
import { categories } from "../../data/categories";
import { brands } from "../../data/brands";
import ProductCard from "../../components/ProductCard";
import { useApp } from "../../context/AppContext";
import {
  mergeById, isVisibleBrand, isVisibleProduct,
} from "../../utils/catalogVisibility";

const screenWidth = Dimensions.get("window").width;
const bannerWidth = screenWidth - 40;
const bannerGap = 12;

const banners = [
  {
    id: "1",
    title: "Discover Something Beautiful",
    subtitle: "Find unique products from local businesses.",
    button: "Explore Brands",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200",
  },
  {
    id: "2",
    title: "Shop Small. Love Local.",
    subtitle: "Meet the people behind your favourite finds.",
    button: "Meet Our Brands",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200",
  },
  {
    id: "3",
    title: "Good Finds, Better Prices",
    subtitle: "Your next favourite find is waiting for you.",
    button: "Discover More",
    image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200",
  },
];

const categoryImages = {
  Clothing: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500",
  "Jewellery & Accessories": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500",
  "Home Bakers": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500",
  Gifts: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500",
  "Beauty & Skincare": "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=500",
  "Home & Handmade": "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=500",
  Books: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500",
  Shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
  "Thrift / Pre-loved": "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500",
};

export default function HomeScreen() {
  const {
    sellerBrands = [],
    sellerProducts = [],
    recentlyViewed = [],
    pinnedBrands = [],
    togglePinnedBrand,
  } = useApp();

  const bannerRef = useRef(null);
  const currentBanner = useRef(0);

  const allBrands = mergeById(sellerBrands, brands);

  const visibleBrands = allBrands
    .filter(isVisibleBrand)
    .sort((a, b) => {
      const aPinned = pinnedBrands.some(
        (id) => String(id) === String(a.id)
      );
      const bPinned = pinnedBrands.some(
        (id) => String(id) === String(b.id)
      );

      return Number(bPinned) - Number(aPinned);
    });

  const allProducts = mergeById(sellerProducts, products);
  const visibleProducts = allProducts.filter((product) =>
    isVisibleProduct(product, allBrands)
  );

  const recentlyViewedProducts = recentlyViewed
    .map((id) =>
      visibleProducts.find(
        (product) => String(product.id) === String(id)
      )
    )
    .filter(Boolean);

  useEffect(() => {
    const timer = setInterval(() => {
      currentBanner.current =
        (currentBanner.current + 1) % banners.length;

      bannerRef.current?.scrollTo({
        x: currentBanner.current * (bannerWidth + bannerGap),
        animated: true,
      });
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const handleBannerScroll = (event) => {
    currentBanner.current = Math.round(
      event.nativeEvent.contentOffset.x / (bannerWidth + bannerGap)
    );
  };

  const renderBrand = (brand) => {
    const isPinned = pinnedBrands.some(
      (id) => String(id) === String(brand.id)
    );

    return (
      <View key={String(brand.id)} style={styles.brandCard}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push(`/seller/${brand.id}`)}
        >
          <Image
            source={{ uri: brand.image }}
            style={styles.brandImage}
          />

          <View style={styles.brandDetails}>
            <Image
              source={{ uri: brand.logo }}
              style={styles.brandLogo}
            />

            <Text style={styles.brandName} numberOfLines={1}>
              {brand.name}
            </Text>

            <Text style={styles.brandCategory} numberOfLines={1}>
              {brand.category}
            </Text>

            <Text style={styles.brandVisit}>Visit Brand →</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.pinButton,
            isPinned && styles.pinnedButton,
          ]}
          activeOpacity={0.8}
          onPress={() => togglePinnedBrand(brand.id)}
        >
          <Ionicons
            name={isPinned ? "pin" : "pin-outline"}
            size={19}
            color={isPinned ? "#FFFFFF" : "#342A26"}
          />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.logoText}>thrifty.</Text>
          <Text style={styles.tagline}>Discover. Shop. Reuse.</Text>
        </View>

        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => router.push("/cart")}
        >
          <Ionicons name="bag-outline" size={23} color="#342A26" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.searchBox}
        onPress={() => router.push("/search")}
      >
        <Ionicons name="search-outline" size={20} color="#8A8179" />
        <Text style={styles.searchPlaceholder}>
          What are you looking for?
        </Text>
        <Ionicons name="options-outline" size={19} color="#78836A" />
      </TouchableOpacity>

      <ScrollView
        ref={bannerRef}
        horizontal
        snapToInterval={bannerWidth + bannerGap}
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bannerList}
        onMomentumScrollEnd={handleBannerScroll}
      >
        {banners.map((banner) => (
          <View key={banner.id} style={styles.banner}>
            <Image
              source={{ uri: banner.image }}
              style={styles.bannerImage}
            />

            <View style={styles.bannerOverlay}>
              <Text style={styles.bannerTitle}>
                {banner.title}
              </Text>

              <Text style={styles.bannerSubtitle}>
                {banner.subtitle}
              </Text>

              <TouchableOpacity
                style={styles.bannerButton}
                onPress={() => router.push("/brands")}
              >
                <Text style={styles.bannerButtonText}>
                  {banner.button}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color="#342A26"
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>
            Discover Local Brands
          </Text>
          <Text style={styles.sectionSubtitle}>
            Explore independent stores and small businesses.
          </Text>
        </View>

        <TouchableOpacity onPress={() => router.push("/brands")}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {visibleBrands.slice(0, 6).map(renderBrand)}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionSubtitle}>
            Explore different collections.
          </Text>
        </View>

        <TouchableOpacity onPress={() => router.push("/categories")}>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {categories.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.categoryItem}
            onPress={() =>
              router.push(`/category/${encodeURIComponent(item.name)}`)
            }
          >
            <Image
              source={{ uri: categoryImages[item.name] }}
              style={styles.categoryImage}
            />
            <Text style={styles.categoryName} numberOfLines={2}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Recently Viewed</Text>
          <Text style={styles.sectionSubtitle}>
            Pick up where you left off.
          </Text>
        </View>
      </View>

      {recentlyViewedProducts.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productList}
        >
          {recentlyViewedProducts.map((product) => (
            <View key={String(product.id)} style={styles.productItem}>
              <ProductCard product={product} />
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyRecent}>
          <Ionicons
            name="time-outline"
            size={30}
            color="#78836A"
          />
          <Text style={styles.emptyRecentTitle}>
            No recently viewed products
          </Text>
          <Text style={styles.emptyRecentText}>
            Products you explore will appear here.
          </Text>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Freshly Added</Text>
          <Text style={styles.sectionSubtitle}>
            Take a look at the latest finds.
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.productList}
      >
        {[...visibleProducts].reverse().slice(0, 8).map((product) => (
          <View key={String(product.id)} style={styles.productItem}>
            <ProductCard product={product} />
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>thrifty.</Text>
        <Text style={styles.footerText}>Discover. Shop. Reuse.</Text>
        <Text style={styles.footerSmall}>
          Supporting local businesses, one find at a time.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F2",
  },
  header: {
    paddingTop: 55,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoText: {
    fontSize: 29,
    fontWeight: "800",
    color: "#342A26",
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 11,
    color: "#8A8179",
    letterSpacing: 1,
  },
  cartButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  searchBox: {
    marginHorizontal: 20,
    marginTop: 20,
    height: 49,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchPlaceholder: {
    flex: 1,
    color: "#A69B91",
    fontSize: 13,
  },
  bannerList: {
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: bannerGap,
  },
  banner: {
    width: bannerWidth,
    height: 205,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#E9DCCB",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  bannerOverlay: {
    flex: 1,
    backgroundColor: "rgba(35, 27, 23, 0.38)",
    justifyContent: "center",
    padding: 20,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    width: "85%",
  },
  bannerSubtitle: {
    color: "#FFFFFF",
    fontSize: 12,
    marginTop: 8,
    width: "85%",
    lineHeight: 18,
  },
  bannerButton: {
    backgroundColor: "#E9DCCB",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 15,
  },
  bannerButtonText: {
    color: "#342A26",
    fontSize: 11,
    fontWeight: "700",
  },
  sectionHeader: {
    marginTop: 28,
    marginBottom: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#342A26",
  },
  sectionSubtitle: {
    fontSize: 11,
    color: "#8A8179",
    marginTop: 4,
  },
  viewAll: {
    color: "#78836A",
    fontSize: 12,
    fontWeight: "700",
  },
  horizontalList: {
    paddingHorizontal: 20,
    gap: 13,
  },
  brandCard: {
    width: 185,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 4,
  },
  brandImage: {
    width: "100%",
    height: 120,
    backgroundColor: "#E9DCCB",
  },
  brandDetails: {
    padding: 11,
  },
  brandLogo: {
    width: 39,
    height: 39,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    marginTop: -30,
    marginBottom: 7,
    backgroundColor: "#E9DCCB",
  },
  brandName: {
    color: "#342A26",
    fontSize: 14,
    fontWeight: "700",
  },
  brandCategory: {
    color: "#8A8179",
    fontSize: 11,
    marginTop: 3,
  },
  brandVisit: {
    color: "#78836A",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 9,
  },
  pinButton: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  pinnedButton: {
    backgroundColor: "#78836A",
  },
  categoryItem: {
    width: 88,
    alignItems: "center",
  },
  categoryImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#E9DCCB",
  },
  categoryName: {
    textAlign: "center",
    color: "#342A26",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 8,
    lineHeight: 14,
  },
  productList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  productItem: {
    width: 165,
  },
  emptyRecent: {
    marginHorizontal: 20,
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    alignItems: "center",
  },
  emptyRecentTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#342A26",
    marginTop: 10,
  },
  emptyRecentText: {
    fontSize: 11,
    color: "#8A8179",
    marginTop: 5,
    textAlign: "center",
  },
  footer: {
    marginTop: 35,
    padding: 25,
    alignItems: "center",
    backgroundColor: "#E9DCCB",
  },
  footerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#342A26",
  },
  footerText: {
    fontSize: 11,
    color: "#62574F",
    marginTop: 3,
  },
  footerSmall: {
    fontSize: 10,
    color: "#8A8179",
    marginTop: 10,
  },
});
