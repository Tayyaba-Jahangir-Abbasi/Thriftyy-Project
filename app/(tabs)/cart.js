
import React from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { products } from "../../data/products";
import { useApp } from "../../context/AppContext";

export default function CartScreen() {
  const {
    cart,
    sellerProducts,
    sellerBrands,
    updateQuantity,
    removeFromCart,
  } = useApp();

  const allProducts = [...products, ...sellerProducts];

  const cartProducts = cart
    .map((cartItem) => {
      const product = allProducts.find(
        (item) => String(item.id) === String(cartItem.id)
      );

      if (!product) return null;

      // Seller products ke brand ka status bhi check karo.
      if (product.isSellerProduct) {
        const brand = sellerBrands.find(
          (item) =>
            String(item.id) ===
            String(product.sellerId || product.brandId)
        );

        if (
          product.status !== "published" ||
          !brand ||
          brand.status !== "published"
        ) {
          return null;
        }
      }

      return {
        ...product,
        quantity: cartItem.quantity,
      };
    })
    .filter(Boolean);

  const total = cartProducts.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const formatPrice = (amount) =>
    `Rs. ${Number(amount).toLocaleString("en-PK")}`;

  const handleRemove = (id) => {
    Alert.alert("Remove item", "Do you want to remove this product?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => removeFromCart(id),
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>My Cart</Text>
      <Text style={styles.subtitle}>
        Your lovely finds are waiting for you.
      </Text>

      {cartProducts.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bag-handle-outline" size={65} color="#C99A91" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>
            Looks like you haven't added anything yet.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.push("/brands")}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {cartProducts.map((item) => (
            <View key={String(item.id)} style={styles.itemCard}>
              <Image
                source={{ uri: item.image }}
                style={styles.productImage}
              />

              <View style={styles.itemDetails}>
                <Text style={styles.productName} numberOfLines={2}>
                  {item.name}
                </Text>

                <Text style={styles.price}>
                  {formatPrice(item.price)}
                </Text>

                <View style={styles.bottomRow}>
                  <View style={styles.quantityBox}>
                    <TouchableOpacity
                      onPress={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      <Ionicons name="remove" size={17} color="#342A26" />
                    </TouchableOpacity>

                    <Text style={styles.quantity}>{item.quantity}</Text>

                    <TouchableOpacity
                      onPress={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      <Ionicons name="add" size={17} color="#342A26" />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleRemove(item.id)}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color="#C66F76"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Order Summary</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                {formatPrice(total)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.summaryValue}>
                Calculated by seller
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {formatPrice(total)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutButton}
              activeOpacity={0.85}
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.checkoutText}>
                Proceed to Checkout
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </>
      )}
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
  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#342A26",
    marginTop: 12,
  },
  subtitle: {
    fontSize: 12,
    color: "#8A817B",
    marginTop: 5,
    marginBottom: 22,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 75,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#342A26",
    marginTop: 18,
  },
  emptyText: {
    color: "#8A817B",
    fontSize: 12,
    marginTop: 7,
    textAlign: "center",
  },
  shopButton: {
    backgroundColor: "#78836A",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },
  shopButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  itemCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 11,
    borderRadius: 16,
    marginBottom: 13,
    elevation: 2,
  },
  productImage: {
    width: 105,
    height: 115,
    borderRadius: 12,
    backgroundColor: "#E9DCCB",
  },
  itemDetails: {
    flex: 1,
    paddingLeft: 12,
    justifyContent: "space-between",
  },
  productName: {
    color: "#342A26",
    fontSize: 14,
    fontWeight: "700",
  },
  price: {
    color: "#78836A",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 5,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
  },
  quantityBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4EFE9",
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 13,
  },
  quantity: {
    fontWeight: "700",
    color: "#342A26",
  },
  summary: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 16,
    marginTop: 12,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#342A26",
    marginBottom: 17,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#8A817B",
  },
  summaryValue: {
    fontSize: 12,
    color: "#342A26",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEE6DD",
    marginVertical: 5,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: "#342A26",
  },
  totalValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#78836A",
  },
  checkoutButton: {
    backgroundColor: "#78836A",
    padding: 15,
    borderRadius: 12,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  checkoutText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
