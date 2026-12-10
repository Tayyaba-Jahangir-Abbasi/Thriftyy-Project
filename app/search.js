
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { products } from "../data/products";
import { categories } from "../data/categories";
import ProductCard from "../components/ProductCard";
import { useApp } from "../context/AppContext";

const categoryImages = {
  Clothing:
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300",
  "Jewellery & Accessories":
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=300",
  "Home Bakers":
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300",
  Gifts:
    "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=300",
  "Beauty & Skincare":
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=300",
  "Home & Handmade":
    "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=300",
  Books:
    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300",
  Shoes:
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300",
  "Thrift / Pre-loved":
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300",
};

export default function SearchScreen() {
  const { sellerProducts = [] } = useApp();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [showSort, setShowSort] = useState(false);

  const allProducts = useMemo(() => {
    return [...products, ...sellerProducts];
  }, [sellerProducts]);

  const filteredProducts = useMemo(() => {
    let result = allProducts.filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        (item.name || "").toLowerCase().includes(query) ||
        (item.category || "").toLowerCase().includes(query) ||
        (item.seller || "").toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "low") {
      result = [...result].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sortBy === "high") {
      result = [...result].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    } else if (sortBy === "name") {
      result = [...result].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }

    return result;
  }, [allProducts, search, selectedCategory, sortBy]);

  const sortLabels = {
    default: "Recommended",
    low: "Price: Low to High",
    high: "Price: High to Low",
    name: "Name: A to Z",
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#342A26" />
        </TouchableOpacity>

        <Text style={styles.heading}>Discover</Text>

        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={21} color="#8B8179" />

        <TextInput
          style={styles.input}
          placeholder="What are you looking for?"
          placeholderTextColor="#A69B91"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons
              name="close-circle"
              size={20}
              color="#8B8179"
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.categoryHeading}>
        <Text style={styles.sectionTitle}>Categories</Text>

        <TouchableOpacity
          onPress={() => setSelectedCategory("All")}
        >
          <Text style={styles.seeAll}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        <TouchableOpacity
          style={styles.categoryItem}
          onPress={() => setSelectedCategory("All")}
        >
          <View
            style={[
              styles.categoryCircle,
              selectedCategory === "All" && styles.selectedCircle,
            ]}
          >
            <Image
              source={{
                uri: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300",
              }}
              style={styles.categoryImage}
            />
          </View>

          <Text style={styles.categoryText}>All</Text>
        </TouchableOpacity>

        {categories.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.categoryItem}
            onPress={() => setSelectedCategory(item.name)}
          >
            <View
              style={[
                styles.categoryCircle,
                selectedCategory === item.name && styles.selectedCircle,
              ]}
            >
              <Image
                source={{ uri: categoryImages[item.name] }}
                style={styles.categoryImage}
              />
            </View>

            <Text numberOfLines={2} style={styles.categoryText}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.sectionTitle}>Explore Finds</Text>

          <Text style={styles.resultCount}>
            {filteredProducts.length} items to discover
          </Text>
        </View>

        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setShowSort(!showSort)}
        >
          <Ionicons
            name="swap-vertical-outline"
            size={18}
            color="#342A26"
          />
          <Text style={styles.sortButtonText}>Sort</Text>
        </TouchableOpacity>
      </View>

      {showSort && (
        <View style={styles.sortOptions}>
          {[
            { label: "Recommended", value: "default" },
            { label: "Price: Low to High", value: "low" },
            { label: "Price: High to Low", value: "high" },
            { label: "Name: A to Z", value: "name" },
          ].map((option) => (
            <TouchableOpacity
              key={option.value}
              style={styles.sortOption}
              onPress={() => {
                setSortBy(option.value);
                setShowSort(false);
              }}
            >
              <Text style={styles.sortOptionText}>
                {option.label}
              </Text>

              {sortBy === option.value && (
                <Ionicons
                  name="checkmark"
                  size={18}
                  color="#78836A"
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.activeSortText}>
        {sortLabels[sortBy]}
      </Text>

      {filteredProducts.length > 0 ? (
        <FlatList
          data={filteredProducts}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.productGrid}
          columnWrapperStyle={styles.productRow}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ProductCard product={item} />
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="search-outline"
            size={55}
            color="#C99A91"
          />

          <Text style={styles.emptyTitle}>Nothing found!</Text>

          <Text style={styles.emptyText}>
            Try searching for something else.
          </Text>

          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => {
              setSearch("");
              setSelectedCategory("All");
              setSortBy("default");
            }}
          >
            <Text style={styles.clearButtonText}>
              Clear Search
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF7F2",
    paddingTop: 48,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  heading: {
    fontSize: 23,
    fontWeight: "800",
    color: "#342A26",
  },
  searchBox: {
    height: 52,
    backgroundColor: "#FFFFFF",
    marginHorizontal: 18,
    borderRadius: 16,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#EEE6DE",
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#342A26",
  },
  categoryHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginHorizontal: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342A26",
  },
  seeAll: {
    color: "#78836A",
    fontSize: 12,
    fontWeight: "700",
  },
  categoryList: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 5,
    gap: 17,
  },
  categoryItem: {
    width: 70,
    alignItems: "center",
  },
  categoryCircle: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#E9DCCB",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedCircle: {
    borderColor: "#78836A",
  },
  categoryImage: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
  },
  categoryText: {
    fontSize: 10,
    color: "#62574F",
    textAlign: "center",
    marginTop: 7,
    minHeight: 27,
  },
  resultsHeader: {
    marginTop: 17,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultCount: {
    fontSize: 12,
    color: "#94877D",
    marginTop: 4,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#E9DCCB",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#342A26",
  },
  sortOptions: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 18,
    marginTop: 8,
    borderRadius: 13,
    paddingHorizontal: 14,
    elevation: 3,
    zIndex: 5,
  },
  sortOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1EBE5",
  },
  sortOptionText: {
    fontSize: 13,
    color: "#342A26",
  },
  activeSortText: {
    fontSize: 11,
    color: "#94877D",
    marginHorizontal: 18,
    marginTop: 10,
    marginBottom: 5,
  },
  productGrid: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },
  productRow: {
    justifyContent: "space-between",
    marginBottom: 15,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#342A26",
    marginTop: 15,
  },
  emptyText: {
    color: "#94877D",
    marginTop: 7,
  },
  clearButton: {
    backgroundColor: "#78836A",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 18,
  },
  clearButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
