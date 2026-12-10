
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { products } from "../data/products";
import { useApp } from "../context/AppContext";

const promoCodes = {
  THRIFTY10: 10,
  SAVE15: 15,
  WELCOME20: 20,
};

export default function CheckoutScreen() {
  const {
    cart,
    placeOrder,
    sellerProducts = [],
  } = useApp();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [placing, setPlacing] = useState(false);

  const allProducts = [...sellerProducts, ...products];

  const orderItems = cart
    .map((cartItem) => {
      const product = allProducts.find(
        (item) => String(item.id) === String(cartItem.id)
      );

      if (!product) return null;

      return {
        id: product.id,
        name: product.name,
        image: product.image,
        price: Number(product.price),
        quantity: cartItem.quantity,
        sellerId: product.sellerId || product.brandId || null,
        brandId: product.brandId || product.sellerId || null,
      };
    })
    .filter(Boolean);

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const discountAmount = Math.round(
    (total * discountPercent) / 100
  );

  const finalTotal = total - discountAmount;

  const formatPrice = (amount) =>
    `Rs. ${Number(amount).toLocaleString("en-PK")}`;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();

    if (!code) {
      Alert.alert("Enter Promo Code", "Please enter a promo code first.");
      return;
    }

    if (!promoCodes[code]) {
      setAppliedPromo("");
      setDiscountPercent(0);
      Alert.alert("Invalid Code", "This promo code is not valid.");
      return;
    }

    if (total <= 0) {
      Alert.alert("Empty Cart", "Add products before applying a promo code.");
      return;
    }

    setAppliedPromo(code);
    setDiscountPercent(promoCodes[code]);

    Alert.alert(
      "Promo Applied!",
      `${promoCodes[code]}% discount has been applied successfully.`
    );
  };

  const removePromo = () => {
    setAppliedPromo("");
    setDiscountPercent(0);
    setPromoInput("");
  };

  const handlePlaceOrder = () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert(
        "Missing Information",
        "Please fill in your name, phone number and delivery address."
      );
      return;
    }

    if (orderItems.length === 0) {
      Alert.alert("Empty Cart", "Please add products before checkout.");
      router.replace("/(tabs)/cart");
      return;
    }

    if (placing) return;
    setPlacing(true);

    const order = {
      id: `THRIFTY-${Date.now()}`,
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: orderItems,
      subtotal: total,
      promoCode: appliedPromo || null,
      discountPercent,
      discountAmount,
      total: finalTotal,
      date: new Date().toLocaleDateString(),
      status: "Order Placed",
      paymentMethod: "Cash on Delivery",
    };

    placeOrder(order);

    Alert.alert(
      "Order Placed!",
      "Your order has been placed successfully.",
      [
        {
          text: "View My Orders",
          onPress: () => router.replace("/orders"),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={23} color="#342A26" />
      </TouchableOpacity>

      <Text style={styles.heading}>Checkout</Text>
      <Text style={styles.subtitle}>
        Just a few details before your order.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Delivery Information</Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          placeholderTextColor="#A69B91"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="03XXXXXXXXX"
          placeholderTextColor="#A69B91"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>Delivery Address</Text>
        <TextInput
          style={[styles.input, styles.addressInput]}
          placeholder="Enter your complete address"
          placeholderTextColor="#A69B91"
          multiline
          value={address}
          onChangeText={setAddress}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Promo Code</Text>

        <View style={styles.promoRow}>
          <TextInput
            style={styles.promoInput}
            placeholder="Enter promo code"
            placeholderTextColor="#A69B91"
            autoCapitalize="characters"
            value={promoInput}
            onChangeText={setPromoInput}
            editable={!appliedPromo}
          />

          {appliedPromo ? (
            <TouchableOpacity
              style={styles.removePromoButton}
              onPress={removePromo}
            >
              <Text style={styles.removePromoText}>Remove</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApplyPromo}
            >
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          )}
        </View>

        {appliedPromo ? (
          <View style={styles.promoSuccess}>
            <Ionicons name="checkmark-circle" size={18} color="#78836A" />
            <Text style={styles.promoSuccessText}>
              {appliedPromo} applied successfully!
            </Text>
          </View>
        ) : (
          <Text style={styles.promoHint}>
            Try THRIFTY10, SAVE15 or WELCOME20
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Order Details</Text>

        {orderItems.map((item) => (
          <View key={String(item.id)} style={styles.orderRow}>
            <Text style={styles.itemName}>
              {item.name} × {item.quantity}
            </Text>
            <Text style={styles.itemPrice}>
              {formatPrice(item.price * item.quantity)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.orderRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.itemPrice}>{formatPrice(total)}</Text>
        </View>

        {discountPercent > 0 && (
          <View style={styles.orderRow}>
            <Text style={styles.discountLabel}>
              Discount ({discountPercent}%)
            </Text>
            <Text style={styles.discountAmount}>
              - {formatPrice(discountAmount)}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.orderRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalPrice}>
            {formatPrice(finalTotal)}
          </Text>
        </View>
      </View>

      <View style={styles.paymentCard}>
        <Ionicons name="cash-outline" size={25} color="#78836A" />
        <View style={{ flex: 1 }}>
          <Text style={styles.paymentTitle}>Cash on Delivery</Text>
          <Text style={styles.paymentSubtitle}>
            Pay when your order arrives.
          </Text>
        </View>
        <Ionicons name="checkmark-circle" size={22} color="#78836A" />
      </View>

      <TouchableOpacity
        style={[
          styles.placeButton,
          placing && { opacity: 0.6 },
        ]}
        onPress={handlePlaceOrder}
        disabled={placing}
        activeOpacity={0.85}
      >
        <Text style={styles.placeButtonText}>Place My Order</Text>
        <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
      </TouchableOpacity>

      <Text style={styles.note}>
        This is a student project. No real payment will be processed.
      </Text>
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
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#E9DCCB",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#342A26",
    marginTop: 18,
  },
  subtitle: {
    fontSize: 12,
    color: "#8A817B",
    marginTop: 5,
    marginBottom: 22,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#342A26",
    marginBottom: 17,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#66574E",
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#FAF7F2",
    borderWidth: 1,
    borderColor: "#EEE6DD",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 13,
    color: "#342A26",
    marginBottom: 16,
  },
  addressInput: {
    height: 90,
    textAlignVertical: "top",
  },
  promoRow: {
    flexDirection: "row",
    gap: 9,
  },
  promoInput: {
    flex: 1,
    backgroundColor: "#FAF7F2",
    borderWidth: 1,
    borderColor: "#EEE6DD",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 13,
    color: "#342A26",
  },
  applyButton: {
    backgroundColor: "#78836A",
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },
  removePromoButton: {
    backgroundColor: "#FCEDEC",
    borderRadius: 10,
    paddingHorizontal: 13,
    justifyContent: "center",
  },
  removePromoText: {
    color: "#B3261E",
    fontWeight: "bold",
    fontSize: 12,
  },
  promoHint: {
    color: "#998D83",
    fontSize: 11,
    marginTop: 10,
  },
  promoSuccess: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  promoSuccessText: {
    color: "#78836A",
    fontSize: 12,
    fontWeight: "600",
  },
  orderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
    gap: 10,
  },
  itemName: {
    flex: 1,
    fontSize: 12,
    color: "#66574E",
  },
  itemPrice: {
    fontSize: 12,
    fontWeight: "600",
    color: "#342A26",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEE6DD",
    marginVertical: 7,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#342A26",
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: "#78836A",
  },
  discountLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#78836A",
  },
  discountAmount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#78836A",
  },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#E9DCCB",
    marginBottom: 18,
  },
  paymentTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#342A26",
  },
  paymentSubtitle: {
    fontSize: 11,
    color: "#66574E",
    marginTop: 3,
  },
  placeButton: {
    backgroundColor: "#78836A",
    padding: 16,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  placeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  note: {
    color: "#9A918A",
    fontSize: 10,
    textAlign: "center",
    marginTop: 13,
  },
});
