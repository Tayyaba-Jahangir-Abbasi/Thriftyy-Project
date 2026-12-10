import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useApp } from "../context/AppContext";

const productStatuses = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "In Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
  { value: "archived", label: "Archived" },
];

export default function SellerProductForm() {
  const { id, brandId } = useLocalSearchParams();

  const {
    sellerBrands,
    sellerProducts,
    addSellerProduct,
    updateSellerProduct,
  } = useApp();

  const productId = Array.isArray(id) ? id[0] : id;
  const selectedBrandId = Array.isArray(brandId) ? brandId[0] : brandId;

  const existingProduct = sellerProducts.find(
    (product) => String(product.id) === String(productId)
  );

  const productBrandId =
    existingProduct?.sellerId ||
    existingProduct?.brandId ||
    selectedBrandId;

  const brand =
    sellerBrands.find(
      (item) => String(item.id) === String(productBrandId)
    ) || sellerBrands[0];

  const [name, setName] = useState(existingProduct?.name || "");
  const [price, setPrice] = useState(
    existingProduct?.price ? String(existingProduct.price) : ""
  );
  const [description, setDescription] = useState(
    existingProduct?.description || ""
  );
  const [condition, setCondition] = useState(
    existingProduct?.condition || "New"
  );
  const [image, setImage] = useState(existingProduct?.image || "");
  const [status, setStatus] = useState(
    existingProduct?.status || "draft"
  );

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select a product image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not open your gallery.");
      console.log(error);
    }
  };

  const handleSave = () => {
    if (!brand) {
      Alert.alert("No Brand", "Please create a brand first.");
      return;
    }

    if (!name.trim() || !price.trim() || !image) {
      Alert.alert(
        "Missing Information",
        "Please enter product name, price and image."
      );
      return;
    }

    if (isNaN(Number(price)) || Number(price) <= 0) {
      Alert.alert("Invalid Price", "Please enter a valid product price.");
      return;
    }

    const productData = {
      name: name.trim(),
      price: Number(price),
      description: description.trim(),
      condition,
      image,
      status,
      category: brand.category,
      seller: brand.name,
      sellerName: brand.name,
      sellerId: brand.id,
      brandId: brand.id,
      location: brand.location || "",
      isSellerProduct: true,
    };

    if (existingProduct) {
      updateSellerProduct(existingProduct.id, productData);
      Alert.alert("Success", "Product updated successfully!");
    } else {
      addSellerProduct(productData);
      Alert.alert("Success", "Product added successfully!");
    }

    router.replace({
      pathname: "/seller-dashboard",
      params: { brandId: String(brand.id) },
    });
  };

  if (!brand) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Brand Found</Text>
        <Text style={styles.emptyText}>
          Please create a brand before adding products.
        </Text>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => router.push("/become-seller")}
        >
          <Text style={styles.saveButtonText}>Create Brand</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() =>
          router.replace({
            pathname: "/seller-dashboard",
            params: { brandId: String(brand.id) },
          })
        }
      >
        <Ionicons name="arrow-back" size={22} color="#222" />
        <Text style={styles.backText}>Back to Dashboard</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>
        {existingProduct ? "Edit Product" : "Add New Product"}
      </Text>

      <Text style={styles.subheading}>
        Adding product to: {brand.name}
      </Text>

      <Text style={styles.label}>Product Image *</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.previewImage} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="camera-outline" size={38} color="#777" />
            <Text style={styles.imagePlaceholderText}>Choose Product Image</Text>
          </View>
        )}
      </TouchableOpacity>

      {image ? (
        <TouchableOpacity onPress={pickImage}>
          <Text style={styles.changeImage}>Change Image</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.label}>Product Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter product name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Price (Rs.) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter product price"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Describe your product"
        value={description}
        onChangeText={setDescription}
        multiline
        textAlignVertical="top"
      />

      <Text style={styles.label}>Condition</Text>

      <View style={styles.conditionRow}>
        {["New", "Like New", "Used"].map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.conditionButton,
              condition === item && styles.selectedCondition,
            ]}
            onPress={() => setCondition(item)}
          >
            <Text
              style={[
                styles.conditionText,
                condition === item && styles.selectedConditionText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Product Status</Text>
      <Text style={styles.statusHint}>
        Draft products will not be visible to customers.
      </Text>

      <View style={styles.statusContainer}>
        {productStatuses.map((item) => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.statusButton,
              status === item.value && styles.selectedStatus,
            ]}
            onPress={() => setStatus(item.value)}
          >
            <Text
              style={[
                styles.statusText,
                status === item.value && styles.selectedStatusText,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>
          {existingProduct ? "Update Product" : "Add Product"}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF8F5",
  },
  content: {
    padding: 20,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  backText: {
    marginLeft: 8,
    color: "#333",
    fontSize: 14,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#222",
  },
  subheading: {
    color: "#777",
    marginTop: 6,
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 9,
    marginTop: 16,
  },
  imagePicker: {
    height: 190,
    backgroundColor: "#fff",
    borderRadius: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholderText: {
    color: "#777",
    marginTop: 8,
  },
  changeImage: {
    color: "#333",
    fontWeight: "600",
    marginTop: 8,
    textAlign: "right",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: "#e5e0da",
    fontSize: 14,
    color: "#222",
  },
  descriptionInput: {
    height: 110,
  },
  conditionRow: {
    flexDirection: "row",
    gap: 9,
  },
  conditionButton: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: "center",
  },
  selectedCondition: {
    backgroundColor: "#292929",
    borderColor: "#292929",
  },
  conditionText: {
    color: "#444",
    fontSize: 12,
  },
  selectedConditionText: {
    color: "#fff",
    fontWeight: "600",
  },
  statusHint: {
    color: "#777",
    fontSize: 12,
    marginTop: -3,
    marginBottom: 10,
  },
  statusContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 9,
  },
  selectedStatus: {
    backgroundColor: "#292929",
    borderColor: "#292929",
  },
  statusText: {
    color: "#444",
    fontSize: 12,
  },
  selectedStatusText: {
    color: "#fff",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#292929",
    padding: 16,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 28,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: "#FAF8F5",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
  },
  emptyText: {
    color: "#777",
    marginTop: 8,
    textAlign: "center",
  },
});