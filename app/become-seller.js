
import React, { useEffect, useState } from "react";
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

const categories = [
  "Clothing",
  "Jewellery & Accessories",
  "Home Bakers",
  "Gifts",
  "Beauty & Skincare",
  "Home & Handmade",
  "Books",
  "Shoes",
  "Thrift / Pre-loved",
];

export default function BecomeSellerScreen() {
  const { brandId } = useLocalSearchParams();
  const { sellerBrands, createSellerBrand, updateSellerBrand } = useApp();

  const isEditing = Boolean(brandId);

  const existingBrand = sellerBrands.find(
    (brand) => String(brand.id) === String(brandId)
  );

  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [brandName, setBrandName] = useState("");
  const [category, setCategory] = useState("");
  const [tagline, setTagline] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [cover, setCover] = useState("");
  const [formLoaded, setFormLoaded] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setFormLoaded(true);
      return;
    }

    if (existingBrand) {
      setOwnerName(existingBrand.ownerName || "");
      setPhone(existingBrand.phone || "");
      setEmail(existingBrand.email || "");
      setBrandName(existingBrand.name || "");
      setCategory(existingBrand.category || "");
      setTagline(existingBrand.tagline || "");
      setLocation(existingBrand.location || "");
      setDescription(existingBrand.description || "");
      setLogo(existingBrand.logo || "");
      setCover(
        existingBrand.cover || existingBrand.image || existingBrand.coverImage || ""
      );
      setFormLoaded(true);
    }
  }, [brandId, sellerBrands.length, existingBrand?.id]);

  const pickImage = async (type) => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow gallery access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: type === "logo" ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      if (type === "logo") {
        setLogo(result.assets[0].uri);
      } else {
        setCover(result.assets[0].uri);
      }
    }
  };

  const handleSubmit = () => {
    if (
      !ownerName.trim() ||
      !phone.trim() ||
      !brandName.trim() ||
      !category ||
      !location.trim()
    ) {
      Alert.alert("Missing information", "Please fill all required fields.");
      return;
    }

    const brandData = {
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      name: brandName.trim(),
      category,
      tagline: tagline.trim(),
      location: location.trim(),
      description: description.trim(),
      logo,
      image: cover,
      cover,
      isUserBrand: true,
    };

    if (isEditing) {
      if (!existingBrand) {
        Alert.alert("Error", "Brand could not be found.");
        return;
      }

      updateSellerBrand(existingBrand.id, brandData);

      Alert.alert("Brand Updated!", "Your brand details have been updated.", [
        {
          text: "Continue",
          onPress: () =>
            router.replace({
              pathname: "/seller-dashboard",
              params: { brandId: String(existingBrand.id) },
            }),
        },
      ]);
    } else {
      createSellerBrand({
        ...brandData,
        createdAt: new Date().toISOString(),
      });

      Alert.alert("Congratulations!", "Your brand has been created.", [
        {
          text: "Continue",
          onPress: () => router.replace("/seller-dashboard"),
        },
      ]);
    }
  };

  if (isEditing && !formLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading brand details...</Text>
      </View>
    );
  }

  if (isEditing && formLoaded && !existingBrand) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Brand not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={23} color="#342A26" />
      </TouchableOpacity>

      <Text style={styles.heading}>
        {isEditing ? "Edit Your Brand" : "Open Your Brand"}
      </Text>
      <Text style={styles.subtitle}>
        {isEditing
          ? "Update your storefront information."
          : "Create your storefront and start sharing your products."}
      </Text>

      <Text style={styles.section}>Your Information</Text>

      <Text style={styles.label}>Owner Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={ownerName}
        onChangeText={setOwnerName}
      />

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="03XXXXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>Email Address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.section}>Brand Details</Text>

      <Text style={styles.label}>Brand Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Your brand name"
        value={brandName}
        onChangeText={setBrandName}
      />

      <Text style={styles.label}>Choose Category *</Text>
      <View style={styles.categoryContainer}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.selectedCategory,
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.selectedCategoryText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Tagline</Text>
      <TextInput
        style={styles.input}
        placeholder="A short line about your brand"
        value={tagline}
        onChangeText={setTagline}
      />

      <Text style={styles.label}>Location *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Islamabad, Pakistan"
        value={location}
        onChangeText={setLocation}
      />

      <Text style={styles.label}>Brand Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Tell customers about your brand..."
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.section}>Brand Images</Text>

      <TouchableOpacity
        style={styles.uploadBox}
        onPress={() => pickImage("logo")}
      >
        {logo ? (
          <Image source={{ uri: logo }} style={styles.logoPreview} />
        ) : (
          <>
            <Ionicons name="image-outline" size={30} color="#C99A91" />
            <Text style={styles.uploadText}>Upload Brand Logo</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.coverUpload}
        onPress={() => pickImage("cover")}
      >
        {cover ? (
          <Image source={{ uri: cover }} style={styles.coverPreview} />
        ) : (
          <>
            <Ionicons name="images-outline" size={30} color="#C99A91" />
            <Text style={styles.uploadText}>Upload Cover Image</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>
          {isEditing ? "Save Changes" : "Create My Brand"}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 35 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF7F2", padding: 20 },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#FAF7F2",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: { color: "#51433D", fontSize: 16 },
  backText: { color: "#78836A", marginTop: 15, fontWeight: "bold" },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E9DCCB",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 35,
  },
  heading: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#342A26",
    marginTop: 22,
  },
  subtitle: { color: "#887A72", marginTop: 7, marginBottom: 25 },
  section: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#342A26",
    marginTop: 22,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#51433D",
    marginBottom: 7,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 15,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E9DCCB",
    color: "#342A26",
  },
  textArea: { height: 100, textAlignVertical: "top" },
  categoryContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryButton: {
    borderWidth: 1,
    borderColor: "#D9C8B8",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: "#FFFFFF",
  },
  selectedCategory: {
    backgroundColor: "#78836A",
    borderColor: "#78836A",
  },
  categoryText: { color: "#51433D", fontSize: 12 },
  selectedCategoryText: { color: "#FFFFFF", fontWeight: "bold" },
  uploadBox: {
    height: 130,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E9DCCB",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  coverUpload: {
    height: 160,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E9DCCB",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  uploadText: { color: "#887A72", marginTop: 8 },
  logoPreview: { width: 100, height: 100, borderRadius: 50 },
  coverPreview: { width: "100%", height: "100%" },
  submitButton: {
    backgroundColor: "#78836A",
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
    marginTop: 28,
  },
  submitText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
});
