
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useApp } from "../context/AppContext";

const trackingSteps = [
  "Order Placed",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export default function OrdersScreen() {
  const { orders, updateOrderStatus } = useApp();
  const [expandedOrders, setExpandedOrders] = useState([]);

  const formatPrice = (amount) =>
    `Rs. ${Number(amount).toLocaleString("en-PK")}`;

  const getCurrentStep = (status) => {
    const index = trackingSteps.indexOf(status || "Order Placed");
    return index >= 0 ? index : 0;
  };

  const toggleTracking = (orderId) => {
    setExpandedOrders((old) =>
      old.some((id) => String(id) === String(orderId))
        ? old.filter((id) => String(id) !== String(orderId))
        : [...old, orderId]
    );
  };

  const renderTracking = (order) => {
    const currentStep = getCurrentStep(order.status);
    const isDelivered = currentStep === trackingSteps.length - 1;

    return (
      <View style={styles.trackingContainer}>
        <View style={styles.trackingHeading}>
          <Ionicons name="location-outline" size={19} color="#78836A" />
          <Text style={styles.trackingTitle}>Order Tracking</Text>
        </View>

        {trackingSteps.map((step, index) => {
          const completed = index <= currentStep;
          const isLast = index === trackingSteps.length - 1;

          return (
            <View key={step} style={styles.stepRow}>
              <View style={styles.timeline}>
                <View
                  style={[
                    styles.stepCircle,
                    completed && styles.completedCircle,
                  ]}
                >
                  <Ionicons
                    name={completed ? "checkmark" : "ellipse-outline"}
                    size={completed ? 15 : 10}
                    color={completed ? "#FFFFFF" : "#B8B0A8"}
                  />
                </View>

                {!isLast && (
                  <View
                    style={[
                      styles.stepLine,
                      index < currentStep && styles.completedLine,
                    ]}
                  />
                )}
              </View>

              <View style={styles.stepTextContainer}>
                <Text
                  style={[
                    styles.stepText,
                    completed && styles.completedStepText,
                  ]}
                >
                  {step}
                </Text>

                {index === currentStep && (
                  <Text style={styles.currentStepLabel}>
                    Current Status
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        <View style={styles.trackingFooter}>
          <Text style={styles.demoNote}>
            Demo tracking — status updates are simulated.
          </Text>

          {!isDelivered ? (
            <TouchableOpacity
              style={styles.updateButton}
              activeOpacity={0.85}
              onPress={() =>
                updateOrderStatus(
                  order.id,
                  trackingSteps[currentStep + 1]
                )
              }
            >
              <Ionicons
                name="refresh-outline"
                size={16}
                color="#FFFFFF"
              />
              <Text style={styles.updateButtonText}>
                Simulate Next Update
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.deliveredMessage}>
              <Ionicons
                name="checkmark-circle"
                size={17}
                color="#78836A"
              />
              <Text style={styles.deliveredText}>
                Your order has been delivered!
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={22} color="#342A26" />
      </TouchableOpacity>

      <Text style={styles.heading}>My Orders</Text>
      <Text style={styles.subtitle}>
        Keep track of everything you have ordered.
      </Text>

      {orders.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons
            name="receipt-outline"
            size={65}
            color="#C99A91"
          />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyText}>
            Your orders will appear here once you place one.
          </Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.replace("/(tabs)")}
          >
            <Text style={styles.shopButtonText}>Explore Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        orders.map((order) => {
          const isExpanded = expandedOrders.some(
            (id) => String(id) === String(order.id)
          );

          return (
            <View key={String(order.id)} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderNumber}>ORDER ID</Text>
                  <Text style={styles.orderId}>{order.id}</Text>
                </View>

                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {order.status || "Order Placed"}
                  </Text>
                </View>
              </View>

              <Text style={styles.date}>
                <Ionicons name="calendar-outline" size={13} />
                {"  "}{order.date}
              </Text>

              {(order.items || []).map((item, index) => (
                <View
                  key={`${order.id}-${item.id}-${index}`}
                  style={styles.productRow}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                  />

                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.quantity}>
                      Quantity: {item.quantity}
                    </Text>
                    <Text style={styles.price}>
                      {formatPrice(item.price * item.quantity)}
                    </Text>
                  </View>
                </View>
              ))}

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalPrice}>
                  {formatPrice(order.total)}
                </Text>
              </View>

              <View style={styles.paymentRow}>
                <Ionicons
                  name="cash-outline"
                  size={16}
                  color="#78836A"
                />
                <Text style={styles.paymentText}>
                  {order.paymentMethod || "Cash on Delivery"}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.trackButton}
                activeOpacity={0.8}
                onPress={() => toggleTracking(order.id)}
              >
                <Ionicons
                  name="location-outline"
                  size={17}
                  color="#78836A"
                />
                <Text style={styles.trackButtonText}>
                  {isExpanded ? "Hide Tracking" : "Track Order"}
                </Text>
                <Ionicons
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={17}
                  color="#78836A"
                />
              </TouchableOpacity>

              {isExpanded && renderTracking(order)}
            </View>
          );
        })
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
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: "#E9DCCB",
    justifyContent: "center",
    alignItems: "center",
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
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },
  shopButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginBottom: 17,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderNumber: {
    fontSize: 9,
    color: "#9A918A",
    letterSpacing: 1,
  },
  orderId: {
    fontSize: 12,
    fontWeight: "700",
    color: "#342A26",
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: "#EAF0E5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusText: {
    color: "#78836A",
    fontSize: 10,
    fontWeight: "700",
  },
  date: {
    color: "#8A817B",
    fontSize: 11,
    marginTop: 14,
    marginBottom: 13,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },
  productImage: {
    width: 72,
    height: 75,
    borderRadius: 11,
    backgroundColor: "#E9DCCB",
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#342A26",
  },
  quantity: {
    color: "#8A817B",
    fontSize: 10,
    marginTop: 5,
  },
  price: {
    color: "#78836A",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#EEE6DD",
    marginVertical: 9,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#342A26",
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: "#78836A",
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
  },
  paymentText: {
    color: "#8A817B",
    fontSize: 11,
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    alignSelf: "flex-start",
    backgroundColor: "#F0F2EB",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    marginTop: 15,
  },
  trackButtonText: {
    color: "#78836A",
    fontSize: 11,
    fontWeight: "700",
  },
  trackingContainer: {
    marginTop: 14,
    padding: 14,
    backgroundColor: "#FAF7F2",
    borderRadius: 13,
  },
  trackingHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 17,
  },
  trackingTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#342A26",
  },
  stepRow: {
    flexDirection: "row",
    minHeight: 43,
  },
  timeline: {
    width: 25,
    alignItems: "center",
  },
  stepCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E9E3DC",
    justifyContent: "center",
    alignItems: "center",
  },
  completedCircle: {
    backgroundColor: "#78836A",
  },
  stepLine: {
    width: 2,
    height: 21,
    backgroundColor: "#DDD5CC",
  },
  completedLine: {
    backgroundColor: "#78836A",
  },
  stepTextContainer: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 12,
  },
  stepText: {
    fontSize: 12,
    color: "#A69B91",
    fontWeight: "500",
  },
  completedStepText: {
    color: "#342A26",
    fontWeight: "700",
  },
  currentStepLabel: {
    fontSize: 10,
    color: "#78836A",
    marginTop: 3,
    fontWeight: "600",
  },
  trackingFooter: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#EEE6DD",
    paddingTop: 13,
  },
  demoNote: {
    fontSize: 10,
    color: "#998D83",
    marginBottom: 12,
  },
  updateButton: {
    backgroundColor: "#78836A",
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  updateButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  deliveredMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  deliveredText: {
    fontSize: 11,
    color: "#78836A",
    fontWeight: "700",
  },
});
