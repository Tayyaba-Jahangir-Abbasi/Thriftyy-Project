
import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useApp } from "../../context/AppContext";

export default function ProfileScreen() {
  const { sellerBrands = [] } = useApp();

  const hasSellerBrand = sellerBrands.length > 0;

  const menuItems = [
    {
      title: "My Orders",
      subtitle: "View your purchases",
      icon: "receipt-outline",
      action: () => router.push("/orders"),
    },
    {
      title: "My Wishlist",
      subtitle: "Your favourite products",
      icon: "heart-outline",
      action: () => router.push("/(tabs)/wishlist"),
    },
    {
      title: "My Cart",
      subtitle: "Products added to your cart",
      icon: "bag-outline",
      action: () => router.push("/(tabs)/cart"),
    },
    {
      title: "Browse Categories",
      subtitle: "Explore all collections",
      icon: "grid-outline",
      action: () => router.push("/(tabs)/categories"),
    },
    {
      title: hasSellerBrand ? "Seller Dashboard" : "Become a Seller",
      subtitle: hasSellerBrand
        ? "Manage your brand and products"
        : "Open your own store on Thrifty",
      icon: "storefront-outline",
      action: () =>
        router.push(
          hasSellerBrand ? "/seller-dashboard" : "/become-seller"
        ),
    },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={42} color="#78836A" />
        </View>

        <Text style={styles.logo}>thrifty.</Text>
        <Text style={styles.welcome}>
          Welcome to your little corner!
        </Text>
      </View>

      <Text style={styles.sectionTitle}>My Account</Text>

      <View style={styles.menuCard}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.title}
            style={[
              styles.menuItem,
              index !== menuItems.length - 1 && styles.menuBorder,
            ]}
            onPress={item.action}
            activeOpacity={0.7}
          >
            <View style={styles.menuIcon}>
              <Ionicons
                name={item.icon}
                size={21}
                color="#78836A"
              />
            </View>

            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={19}
              color="#A69B91"
            />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>About Thrifty</Text>
        <Text style={styles.aboutText}>
          Discover. Shop. Reuse. Find unique products and support
          local sellers, all in one place.
        </Text>
      </View>

      <Text style={styles.footer}>Made with care · Thrifty</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF7F2",
  },
  content: {
    padding: 18,
    paddingBottom: 35,
  },
  profileHeader: {
    alignItems: "center",
    paddingVertical: 25,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 50,
    backgroundColor: "#E9DCCB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  logo: {
    fontSize: 29,
    fontWeight: "800",
    color: "#342A26",
  },
  welcome: {
    fontSize: 12,
    color: "#8A817B",
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342A26",
    marginTop: 27,
    marginBottom: 13,
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 14,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F0EAE3",
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F5F0E9",
    alignItems: "center",
    justifyContent: "center",
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    color: "#342A26",
    fontSize: 13,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: "#9A918A",
    fontSize: 10,
    marginTop: 4,
  },
  aboutCard: {
    backgroundColor: "#E9DCCB",
    padding: 18,
    borderRadius: 16,
    marginTop: 22,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#342A26",
  },
  aboutText: {
    fontSize: 11,
    color: "#66574E",
    lineHeight: 18,
    marginTop: 7,
  },
  footer: {
    textAlign: "center",
    color: "#A69B91",
    fontSize: 10,
    marginTop: 25,
  },
});
