
import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";

const brandStatuses = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const productStatuses = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "In Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
  { value: "archived", label: "Archived" },
];

const statusLabel = (status, statuses) =>
  statuses.find((item) => item.value === status)?.label || "Draft";

export default function SellerDashboard() {
  const { brandId } = useLocalSearchParams();

  const {
    sellerBrands,
    sellerProducts,
    orders,
    deleteSellerProduct,
    deleteSellerBrand,
    setBrandStatus,
    setProductStatus,
  } = useApp();

  const selectedBrand =
    sellerBrands.find((brand) => String(brand.id) === String(brandId)) ||
    sellerBrands[0];

  const myProducts = selectedBrand
    ? sellerProducts.filter(
        (product) =>
          String(product.sellerId || product.brandId) ===
          String(selectedBrand.id)
      )
    : [];

  const myOrders = selectedBrand
    ? orders.filter((order) =>
        (order.items || []).some((item) =>
          myProducts.some(
            (product) => String(product.id) === String(item.id)
          )
        )
      )
    : [];

  const selectBrand = (id) => {
    router.replace({
      pathname: "/seller-dashboard",
      params: { brandId: String(id) },
    });
  };

  const editBrand = () => {
    router.push({
      pathname: "/become-seller",
      params: { brandId: String(selectedBrand.id) },
    });
  };

  const changeBrandStatus = () => {
    Alert.alert(
      "Brand Status",
      "Choose how you want this brand to appear.",
      [
        {
          text: "Draft",
          onPress: () => setBrandStatus(selectedBrand.id, "draft"),
        },
        {
          text: "Publish",
          onPress: () => setBrandStatus(selectedBrand.id, "published"),
        },
        {
          text: "Archive",
          onPress: () => setBrandStatus(selectedBrand.id, "archived"),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const changeProductStatus = (product) => {
    Alert.alert(
      "Product Status",
      `Choose a status for ${product.name}.`,
      [
        {
          text: "Draft",
          onPress: () => setProductStatus(product.id, "draft"),
        },
        {
          text: "In Stock",
          onPress: () => setProductStatus(product.id, "published"),
        },
        {
          text: "Out of Stock",
          onPress: () => setProductStatus(product.id, "out_of_stock"),
        },
        {
          text: "Archive",
          onPress: () => setProductStatus(product.id, "archived"),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const confirmDeleteProduct = (product) => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteSellerProduct(product.id),
        },
      ]
    );
  };

  const confirmDeleteBrand = () => {
    Alert.alert(
      "Delete Brand",
      `Delete "${selectedBrand.name}" and all its products? Your previous orders will remain.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteSellerBrand(selectedBrand.id);
            router.replace("/seller-dashboard");
          },
        },
      ]
    );
  };

  if (sellerBrands.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="storefront-outline" size={65} color="#777" />
        <Text style={styles.emptyTitle}>No Brand Yet</Text>
        <Text style={styles.emptyText}>
          Create your first brand to start selling on Thrifty.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push("/become-seller")}
        >
          <Text style={styles.primaryButtonText}>Create Your Brand</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Seller Dashboard</Text>
          <Text style={styles.subheading}>Manage your brands and products</Text>
        </View>

        <TouchableOpacity
          style={styles.addBrandButton}
          onPress={() => router.push("/become-seller")}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addBrandText}>New Brand</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>My Brands</Text>

      {sellerBrands.map((brand) => {
        const active = String(brand.id) === String(selectedBrand?.id);

        return (
          <TouchableOpacity
            key={brand.id}
            style={[styles.brandSelector, active && styles.activeBrand]}
            onPress={() => selectBrand(brand.id)}
          >
            <View style={styles.brandIcon}>
              {brand.image || brand.logo || brand.coverImage ? (
                <Image
                  source={{
                    uri: brand.image || brand.logo || brand.coverImage,
                  }}
                  style={styles.brandImage}
                />
              ) : (
                <Ionicons name="storefront-outline" size={25} color="#333" />
              )}
            </View>

            <View style={styles.brandSelectorInfo}>
              <Text style={styles.brandSelectorName}>{brand.name}</Text>
              <Text style={styles.brandSelectorCategory}>
                {brand.category || "Your Brand"}
              </Text>
              <Text style={styles.smallStatus}>
                {statusLabel(brand.status || "published", brandStatuses)}
              </Text>
            </View>

            <View style={styles.manageLabel}>
              <Text style={styles.manageText}>
                {active ? "Selected" : "Manage"}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#333" />
            </View>
          </TouchableOpacity>
        );
      })}

      {selectedBrand && (
        <>
          <View style={styles.brandHeader}>
            <Text style={styles.brandTitle}>{selectedBrand.name}</Text>
            <Text style={styles.brandCategory}>
              {selectedBrand.category || "Your Brand"}
            </Text>

            <View style={styles.currentStatus}>
              <Text style={styles.statusHeading}>Brand Status: </Text>
              <Text style={styles.statusValue}>
                {statusLabel(selectedBrand.status || "published", brandStatuses)}
              </Text>
            </View>

            <Text style={styles.statusHint}>
              Draft and Archived brands are hidden from customers.
            </Text>

            {selectedBrand.location ? (
              <Text style={styles.location}>
                <Ionicons name="location-outline" size={14} />
                {" "}{selectedBrand.location}
              </Text>
            ) : null}

            <View style={styles.brandActions}>
              <TouchableOpacity
                style={styles.outlineButton}
                onPress={editBrand}
              >
                <Ionicons name="create-outline" size={17} color="#333" />
                <Text style={styles.outlineButtonText}>Edit Brand</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.outlineButton}
                onPress={changeBrandStatus}
              >
                <Ionicons name="swap-horizontal-outline" size={17} color="#333" />
                <Text style={styles.outlineButtonText}>Change Status</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBrandButton}
                onPress={confirmDeleteBrand}
              >
                <Ionicons name="trash-outline" size={17} color="#B3261E" />
                <Text style={styles.deleteBrandText}>Delete Brand</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.viewStoreButton}
              onPress={() =>
                router.push({
                  pathname: "/seller/[id]",
                  params: { id: String(selectedBrand.id) },
                })
              }
            >
              <Ionicons name="eye-outline" size={17} color="#333" />
              <Text style={styles.outlineButtonText}>View Store</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="cube-outline" size={23} color="#333" />
              <Text style={styles.statNumber}>{myProducts.length}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="receipt-outline" size={23} color="#333" />
              <Text style={styles.statNumber}>{myOrders.length}</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Products</Text>

            <TouchableOpacity
              style={styles.addProductButton}
              onPress={() =>
                router.push({
                  pathname: "/seller-product-form",
                  params: { brandId: String(selectedBrand.id) },
                })
              }
            >
              <Ionicons name="add" size={19} color="#fff" />
              <Text style={styles.addProductText}>Add Product</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryText}>
              Draft: {myProducts.filter((p) => p.status === "draft").length}
            </Text>
            <Text style={styles.summaryText}>
              In Stock: {myProducts.filter((p) => (p.status || "published") === "published").length}
            </Text>
            <Text style={styles.summaryText}>
              Out: {myProducts.filter((p) => p.status === "out_of_stock").length}
            </Text>
          </View>

          {myProducts.length === 0 ? (
            <View style={styles.emptyProducts}>
              <Ionicons name="cube-outline" size={40} color="#999" />
              <Text style={styles.emptyProductTitle}>No products yet</Text>
              <Text style={styles.emptyText}>
                Add your first product to this brand.
              </Text>
            </View>
          ) : (
            myProducts.map((item) => (
              <View style={styles.productCard} key={item.id}>
                {item.image ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.productImage}
                  />
                ) : (
                  <View style={styles.productPlaceholder}>
                    <Ionicons name="image-outline" size={28} color="#999" />
                  </View>
                )}

                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {item.name}
                  </Text>

                  <Text style={styles.productPrice}>Rs. {item.price}</Text>

                  <Text style={styles.productStatus}>
                    Status: {statusLabel(item.status || "published", productStatuses)}
                  </Text>

                  <View style={styles.productActions}>
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() =>
                        router.push({
                          pathname: "/seller-product-form",
                          params: {
                            id: String(item.id),
                            brandId: String(selectedBrand.id),
                          },
                        })
                      }
                    >
                      <Ionicons name="create-outline" size={16} color="#333" />
                      <Text style={styles.editText}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.statusButton}
                      onPress={() => changeProductStatus(item)}
                    >
                      <Ionicons name="swap-horizontal-outline" size={16} color="#333" />
                      <Text style={styles.editText}>Status</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => confirmDeleteProduct(item)}
                    >
                      <Ionicons name="trash-outline" size={16} color="#B3261E" />
                      <Text style={styles.deleteText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}

          <Text style={styles.sectionTitle}>Received Orders</Text>

          {myOrders.length === 0 ? (
            <Text style={styles.noOrders}>No orders for this brand yet.</Text>
          ) : (
            myOrders.map((order, index) => (
              <View style={styles.orderCard} key={order.id || index}>
                <Text style={styles.orderTitle}>
                  Order #{order.id || index + 1}
                </Text>
                <Text style={styles.orderDetail}>
                  Items: {(order.items || []).filter((item) =>
                    myProducts.some(
                      (product) => String(product.id) === String(item.id)
                    )
                  ).length}
                </Text>
                <Text style={styles.orderDetail}>
                  Status: {order.status || "Placed"}
                </Text>
              </View>
            ))
          )}
        </>
      )}

      <View style={{ height: 35 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF8F5",
    padding: 18,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 35,
    marginBottom: 25,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#222",
  },
  subheading: {
    color: "#777",
    marginTop: 5,
    fontSize: 12,
  },
  addBrandButton: {
    backgroundColor: "#292929",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  addBrandText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#222",
    marginTop: 15,
    marginBottom: 13,
  },
  brandSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  activeBrand: {
    borderColor: "#333",
    borderWidth: 1.5,
    backgroundColor: "#F2EEE8",
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#eee9e2",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  brandImage: {
    width: "100%",
    height: "100%",
  },
  brandSelectorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  brandSelectorName: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#222",
  },
  brandSelectorCategory: {
    color: "#777",
    fontSize: 12,
    marginTop: 4,
  },
  smallStatus: {
    color: "#555",
    fontSize: 11,
    marginTop: 4,
    fontWeight: "600",
  },
  manageLabel: {
    flexDirection: "row",
    alignItems: "center",
  },
  manageText: {
    fontSize: 12,
    color: "#444",
    marginRight: 3,
  },
  brandHeader: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 18,
    marginTop: 15,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
  },
  brandCategory: {
    color: "#777",
    marginTop: 5,
  },
  currentStatus: {
    flexDirection: "row",
    marginTop: 13,
  },
  statusHeading: {
    color: "#555",
    fontSize: 13,
  },
  statusValue: {
    color: "#222",
    fontSize: 13,
    fontWeight: "bold",
  },
  statusHint: {
    color: "#888",
    fontSize: 11,
    marginTop: 5,
  },
  location: {
    color: "#777",
    marginTop: 8,
    fontSize: 12,
  },
  brandActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 18,
    gap: 10,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 9,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  outlineButtonText: {
    color: "#333",
    fontWeight: "600",
    fontSize: 12,
  },
  viewStoreButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 9,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  deleteBrandButton: {
    borderWidth: 1,
    borderColor: "#E8C5C2",
    borderRadius: 9,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  deleteBrandText: {
    color: "#B3261E",
    fontWeight: "600",
    fontSize: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#222",
    marginTop: 5,
  },
  statLabel: {
    color: "#777",
    fontSize: 12,
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  addProductButton: {
    backgroundColor: "#292929",
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
  },
  addProductText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  summaryText: {
    color: "#666",
    fontSize: 11,
  },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 13,
    padding: 10,
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
  },
  productImage: {
    width: 90,
    height: 95,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  productPlaceholder: {
    width: 90,
    height: 95,
    borderRadius: 10,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#222",
  },
  productPrice: {
    color: "#555",
    fontWeight: "600",
    marginTop: 7,
  },
  productStatus: {
    color: "#777",
    fontSize: 11,
    marginTop: 5,
  },
  productActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  editButton: {
    backgroundColor: "#F0EDE8",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusButton: {
    backgroundColor: "#F0EDE8",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editText: {
    fontSize: 11,
    color: "#333",
  },
  deleteButton: {
    backgroundColor: "#FCEDEC",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  deleteText: {
    fontSize: 11,
    color: "#B3261E",
  },
  emptyProducts: {
    backgroundColor: "#fff",
    padding: 25,
    borderRadius: 13,
    alignItems: "center",
  },
  emptyProductTitle: {
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
  },
  emptyText: {
    color: "#777",
    textAlign: "center",
    marginTop: 7,
    fontSize: 13,
  },
  noOrders: {
    color: "#777",
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
  },
  orderCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  orderTitle: {
    fontWeight: "bold",
    color: "#222",
  },
  orderDetail: {
    color: "#777",
    marginTop: 5,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#FAF8F5",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 15,
  },
  primaryButton: {
    backgroundColor: "#292929",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
