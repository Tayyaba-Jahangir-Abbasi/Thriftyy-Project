
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { categories } from "../../data/categories";

const categoryImages = {
  Clothing: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600",
  "Jewellery & Accessories": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600",
  "Home Bakers": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600",
  Gifts: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600",
  "Beauty & Skincare": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600",
  "Home & Handmade": "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600",
  Books: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600",
  Shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  "Thrift / Pre-loved": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600",
};

export default function CategoriesScreen() {
  return (
    <ScrollView
      style={styles.screen}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>Explore Categories</Text>
        <Text style={styles.subtitle}>
          Find something you will love.
        </Text>
      </View>

      <View style={styles.grid}>
        {categories.map((item, index) => (
          <TouchableOpacity
            key={item.id || item.name || index}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push(`/category/${encodeURIComponent(item.name)}`)
            }
          >
            <Image
              source={{
                uri:
                  categoryImages[item.name] ||
                  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600",
              }}
              style={styles.image}
            />

            <View style={styles.overlay}>
              <Text style={styles.categoryName}>{item.name}</Text>
              <View style={styles.arrow}>
                <Ionicons
                  name="arrow-forward"
                  size={17}
                  color="#342A26"
                />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Discover. Shop. Reuse.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF7F2",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 22,
  },
  heading: {
    color: "#342A26",
    fontSize: 26,
    fontWeight: "900",
  },
  subtitle: {
    color: "#8A8079",
    marginTop: 7,
    fontSize: 13,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },
  card: {
    width: "48.5%",
    height: 185,
    borderRadius: 17,
    overflow: "hidden",
    marginBottom: 13,
    backgroundColor: "#E9DCCB",
  },
  image: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.22)",
    padding: 12,
    justifyContent: "flex-end",
    flexDirection: "row",
    alignItems: "flex-end",
  },
  categoryName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    flex: 1,
    marginRight: 5,
  },
  arrow: {
    backgroundColor: "#FFFFFF",
    width: 30,
    height: 30,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    alignItems: "center",
    padding: 25,
  },
  footerText: {
    color: "#78836A",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "700",
  },
});
