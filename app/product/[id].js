
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { products } from "../../data/products";
import { brands } from "../../data/brands";
import { useApp } from "../../context/AppContext";
import {
  mergeById,
  isVisibleProduct,
  isOutOfStock,
} from "../../utils/catalogVisibility";

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams();

  const {
    wishlist = [],
    toggleWishlist,
    addToCart,
    addRecentlyViewed,
    reviews = [],
    addProductReview,
    sellerProducts = [],
    sellerBrands = [],
  } = useApp();

  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const allBrands = mergeById(sellerBrands, brands);
  const allProducts = mergeById(sellerProducts, products);

  const product = allProducts.find(
    (item) => String(item.id) === String(id)
  );

  const productIsVisible =
    product && isVisibleProduct(product, allBrands);

  useEffect(() => {
    if (product && productIsVisible) {
      addRecentlyViewed(product.id);
    }
  }, [id, product?.id, productIsVisible]);

  if (!product || !productIsVisible) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Product not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isWishlisted = wishlist.some(
    (item) => String(item) === String(product.id)
  );

  const sellerId = product.sellerId || product.brandId;
  const outOfStock = isOutOfStock(product);

  const productReviews = reviews.filter(
    (review) => String(review.productId) === String(product.id)
  );

  const averageRating =
    productReviews.length > 0
      ? (
          productReviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / productReviews.length
        ).toFixed(1)
      : "0.0";

  const handleSubmitReview = () => {
    if (selectedRating === 0) {
      Alert.alert("Rating Required", "Please select a star rating.");
      return;
    }

    if (!reviewText.trim()) {
      Alert.alert("Review Required", "Please write a short review.");
      return;
    }

    const submitted = addProductReview(
      product.id,
      selectedRating,
      reviewText
    );

    if (submitted) {
      setSelectedRating(0);
      setReviewText("");
      Alert.alert("Thank You!", "Your review has been submitted.");
    }
  };

  const handleAddToCart = () => {
    if (outOfStock) {
      Alert.alert("Out of Stock", "This product is currently unavailable.");
      return;
    }

    const added = addToCart(product.id);

    if (!added) {
      Alert.alert("Unavailable", "This product cannot be added to your cart.");
      return;
    }

    Alert.alert("Added to Cart", `${product.name} has been added to your cart.`);
  };

  const handleGoToCart = () => {
    if (outOfStock) {
      Alert.alert("Out of Stock", "This product cannot be added to your cart right now.");
      return;
    }

    const added = addToCart(product.id);

    if (!added) {
      Alert.alert("Unavailable", "This product cannot be added to your cart.");
      return;
    }

    router.push("/(tabs)/cart");
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.image} />

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={23} color="#342A26" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => toggleWishlist(product.id)}
        >
          <Ionicons
            name={isWishlisted ? "heart" : "heart-outline"}
            size={25}
            color={isWishlisted ? "#C76D70" : "#342A26"}
          />
        </TouchableOpacity>

        {outOfStock && (
          <View style={styles.stockImageBadge}>
            <Text style={styles.stockBadgeText}>OUT OF STOCK</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.productName}>{product.name}</Text>

        <Text style={styles.price}>
          Rs. {Number(product.price).toLocaleString("en-PK")}
        </Text>

        <View style={styles.ratingSummary}>
          <Ionicons name="star" size={18} color="#E5A33B" />
          <Text style={styles.ratingNumber}>{averageRating}</Text>
          <Text style={styles.ratingCount}>
            ({productReviews.length} reviews)
          </Text>
        </View>

        {outOfStock ? (
          <View style={styles.stockNotice}>
            <Ionicons name="alert-circle-outline" size={18} color="#A64D4D" />
            <Text style={styles.stockNoticeText}>
              This product is currently out of stock.
            </Text>
          </View>
        ) : null}

        <View style={styles.conditionBox}>
          <Ionicons name="pricetag-outline" size={17} color="#78836A" />
          <Text style={styles.condition}>
            {product.condition || "New"}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.heading}>Product Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.divider} />

        <Text style={styles.heading}>Seller Information</Text>

        <TouchableOpacity
          style={styles.sellerCard}
          onPress={() => sellerId && router.push(`/seller/${sellerId}`)}
          disabled={!sellerId}
        >
          <View style={styles.sellerIcon}>
            <Ionicons name="storefront-outline" size={25} color="#78836A" />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.sellerName}>
              {product.seller || "Local Seller"}
            </Text>

            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={13} color="#8B8179" />
              <Text style={styles.sellerLocation}>
                {product.location || "Location not provided"}
              </Text>
            </View>

            <Text style={styles.viewSeller}>View Seller Profile</Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#8B8179" />
        </TouchableOpacity>

        <View style={styles.deliveryBox}>
          <Ionicons name="cube-outline" size={22} color="#78836A" />
          <View style={{ flex: 1 }}>
            <Text style={styles.deliveryTitle}>Delivery Information</Text>
            <Text style={styles.deliveryText}>
              Delivery details can be confirmed with the seller.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.cartButton, outOfStock && styles.disabledButton]}
          onPress={handleAddToCart}
          disabled={outOfStock}
          activeOpacity={0.85}
        >
          <Ionicons name="bag-add-outline" size={21} color="#FFFFFF" />
          <Text style={styles.cartButtonText}>
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.buyButton, outOfStock && styles.disabledOutlineButton]}
          onPress={handleGoToCart}
          disabled={outOfStock}
          activeOpacity={0.85}
        >
          <Text style={styles.buyButtonText}>
            {outOfStock ? "Currently Unavailable" : "Go to Cart"}
          </Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <Text style={styles.heading}>Ratings & Reviews</Text>

        <View style={styles.reviewSummary}>
          <Text style={styles.bigRating}>{averageRating}</Text>
          <View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={
                    star <= Math.round(Number(averageRating))
                      ? "star"
                      : "star-outline"
                  }
                  size={18}
                  color="#E5A33B"
                />
              ))}
            </View>
            <Text style={styles.ratingCount}>
              {productReviews.length} customer reviews
            </Text>
          </View>
        </View>

        <Text style={styles.subHeading}>Write a Review</Text>
        <Text style={styles.smallLabel}>Select your rating</Text>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setSelectedRating(star)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={star <= selectedRating ? "star" : "star-outline"}
                size={32}
                color="#E5A33B"
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.reviewInput}
          placeholder="Share your experience with this product..."
          placeholderTextColor="#A69B91"
          value={reviewText}
          onChangeText={setReviewText}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.submitReviewButton}
          onPress={handleSubmitReview}
          activeOpacity={0.85}
        >
          <Text style={styles.submitReviewText}>Submit Review</Text>
        </TouchableOpacity>

        <Text style={styles.subHeading}>Customer Reviews</Text>

        {productReviews.length === 0 ? (
          <View style={styles.emptyReviews}>
            <Ionicons name="chatbubble-outline" size={28} color="#A69B91" />
            <Text style={styles.emptyReviewText}>
              No reviews yet. Be the first to review this product!
            </Text>
          </View>
        ) : (
          productReviews.map((review) => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewCardTop}>
                <Text style={styles.reviewerName}>Customer</Text>
                <Text style={styles.reviewDate}>
                  {new Date(review.createdAt).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons
                    key={star}
                    name={
                      star <= Number(review.rating)
                        ? "star"
                        : "star-outline"
                    }
                    size={15}
                    color="#E5A33B"
                  />
                ))}
              </View>

              <Text style={styles.reviewComment}>{review.comment}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF7F2" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAF7F2",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#342A26" },
  backText: { color: "#78836A", marginTop: 12 },
  imageContainer: {
    height: 350,
    position: "relative",
    backgroundColor: "#E9DCCB",
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  backButton: {
    position: "absolute",
    top: 55,
    left: 18,
    backgroundColor: "#FFFFFF",
    width: 42,
    height: 42,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  heartButton: {
    position: "absolute",
    top: 55,
    right: 18,
    backgroundColor: "#FFFFFF",
    width: 42,
    height: 42,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  stockImageBadge: {
    position: "absolute",
    bottom: 16,
    left: 16,
    backgroundColor: "#A64D4D",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  stockBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  content: { padding: 20, paddingBottom: 40 },
  category: {
    color: "#78836A",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  productName: {
    color: "#342A26",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 8,
  },
  price: {
    color: "#78836A",
    fontSize: 23,
    fontWeight: "800",
    marginTop: 12,
  },
  ratingSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  ratingNumber: { color: "#342A26", fontWeight: "800", fontSize: 15 },
  ratingCount: { color: "#8B8179", fontSize: 12 },
  stockNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F8E9E7",
    padding: 12,
    borderRadius: 12,
    marginTop: 15,
  },
  stockNoticeText: {
    color: "#A64D4D",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  conditionBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E9DCCB",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
    gap: 6,
  },
  condition: { color: "#51463E", fontSize: 12, fontWeight: "600" },
  divider: { height: 1, backgroundColor: "#E8DFD5", marginVertical: 22 },
  heading: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342A26",
    marginBottom: 12,
  },
  description: { color: "#81766E", fontSize: 14, lineHeight: 23 },
  reviewSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },
  bigRating: { fontSize: 35, fontWeight: "800", color: "#342A26" },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  subHeading: {
    fontSize: 15,
    fontWeight: "800",
    color: "#342A26",
    marginTop: 12,
    marginBottom: 10,
  },
  smallLabel: { color: "#81766E", fontSize: 12, marginBottom: 8 },
  reviewInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8DFD5",
    borderRadius: 13,
    padding: 14,
    minHeight: 100,
    marginTop: 15,
    color: "#342A26",
    fontSize: 13,
  },
  submitReviewButton: {
    backgroundColor: "#78836A",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  submitReviewText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  emptyReviews: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 14,
    alignItems: "center",
    gap: 10,
  },
  emptyReviewText: {
    color: "#8B8179",
    fontSize: 12,
    textAlign: "center",
  },
  reviewCard: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 13,
    marginTop: 10,
  },
  reviewCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  reviewerName: { color: "#342A26", fontSize: 13, fontWeight: "700" },
  reviewDate: { color: "#A69B91", fontSize: 11 },
  reviewComment: {
    color: "#81766E",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },
  sellerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },
  sellerIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: "#E9DCCB",
    alignItems: "center",
    justifyContent: "center",
  },
  sellerName: { color: "#342A26", fontWeight: "700", fontSize: 15 },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 5 },
  sellerLocation: { color: "#8B8179", fontSize: 12, marginLeft: 3 },
  viewSeller: {
    color: "#78836A",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },
  deliveryBox: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#E9DCCB",
    padding: 15,
    borderRadius: 15,
    marginTop: 22,
    alignItems: "center",
  },
  deliveryTitle: { color: "#342A26", fontWeight: "700", fontSize: 14 },
  deliveryText: { color: "#81766E", fontSize: 12, marginTop: 4 },
  cartButton: {
    backgroundColor: "#78836A",
    padding: 16,
    borderRadius: 14,
    marginTop: 25,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },
  cartButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  disabledButton: { backgroundColor: "#A9A9A0" },
  buyButton: {
    borderWidth: 1,
    borderColor: "#78836A",
    padding: 15,
    borderRadius: 14,
    marginTop: 12,
    alignItems: "center",
  },
  buyButtonText: { color: "#78836A", fontSize: 15, fontWeight: "700" },
  disabledOutlineButton: { borderColor: "#A9A9A0" },
});
