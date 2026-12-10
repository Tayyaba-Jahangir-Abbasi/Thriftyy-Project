
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AppContext = createContext(null);
const STORAGE_KEY = "THRIFTY_APP_DATA";

export function AppProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [pinnedBrands, setPinnedBrands] = useState([]);
  const [sellerBrands, setSellerBrands] = useState([]);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          const data = JSON.parse(saved);

          setWishlist(data.wishlist || []);
          setCart(data.cart || []);
          setOrders(data.orders || []);
          setRecentlyViewed(data.recentlyViewed || []);
          setReviews(data.reviews || []);
          setPinnedBrands(data.pinnedBrands || []);

          setSellerBrands(
            (data.sellerBrands || []).map((brand) => ({
              ...brand,
              status: brand.status || "published",
            }))
          );

          setSellerProducts(
            (data.sellerProducts || []).map((product) => ({
              ...product,
              status: product.status || "published",
            }))
          );
        }
      } catch (error) {
        console.log("Error loading app data:", error);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        wishlist,
        cart,
        orders,
        recentlyViewed,
        reviews,
        pinnedBrands,
        sellerBrands,
        sellerProducts,
      })
    ).catch((error) => console.log("Error saving app data:", error));
  }, [
    wishlist,
    cart,
    orders,
    recentlyViewed,
    reviews,
    pinnedBrands,
    sellerBrands,
    sellerProducts,
    loaded,
  ]);

  const togglePinnedBrand = (id) => {
    if (id == null) return;

    setPinnedBrands((old) =>
      old.some((item) => String(item) === String(id))
        ? old.filter((item) => String(item) !== String(id))
        : [...old, id]
    );
  };

  const addRecentlyViewed = (id) => {
    if (id == null) return;

    setRecentlyViewed((old) => [
      id,
      ...old.filter((item) => String(item) !== String(id)),
    ].slice(0, 10));
  };

  const addProductReview = (productId, rating, comment) => {
    if (!productId || !rating || !comment.trim()) {
      return false;
    }

    const newReview = {
      id: `review_${Date.now()}`,
      productId,
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    setReviews((old) => [newReview, ...old]);

    return true;
  };

  const toggleWishlist = (id) => {
    setWishlist((old) =>
      old.some((item) => String(item) === String(id))
        ? old.filter((item) => String(item) !== String(id))
        : [...old, id]
    );
  };

  const addToCart = (id) => {
    const sellerProduct = sellerProducts.find(
      (product) => String(product.id) === String(id)
    );

    if (sellerProduct) {
      const brand = sellerBrands.find(
        (item) =>
          String(item.id) ===
          String(sellerProduct.sellerId || sellerProduct.brandId)
      );

      if (
        sellerProduct.status !== "published" ||
        !brand ||
        brand.status !== "published"
      ) {
        return false;
      }
    }

    setCart((old) => {
      const found = old.find((item) => String(item.id) === String(id));

      if (found) {
        return old.map((item) =>
          String(item.id) === String(id)
            ? { ...item, quantity: (Number(item.quantity) || 1) + 1 }
            : item
        );
      }

      return [...old, { id, quantity: 1 }];
    });

    return true;
  };

  const removeFromCart = (id) => {
    setCart((old) =>
      old.filter((item) => String(item.id) !== String(id))
    );
  };

  const updateQuantity = (id, quantity) => {
    if (Number(quantity) <= 0) {
      removeFromCart(id);
      return;
    }

    setCart((old) =>
      old.map((item) =>
        String(item.id) === String(id)
          ? { ...item, quantity: Number(quantity) }
          : item
      )
    );
  };

  const placeOrder = (order) => {
    setOrders((old) => [order, ...old]);
    setCart([]);
  };

  const createSellerBrand = (brand) => {
    const id = `sellerBrand_${Date.now()}`;

    const newBrand = {
      ...brand,
      id,
      status: brand.status || "draft",
      isUserBrand: true,
      createdAt: new Date().toISOString(),
    };

    setSellerBrands((old) => [newBrand, ...old]);
    return newBrand;
  };

  const updateSellerBrand = (id, updates) => {
    setSellerBrands((old) =>
      old.map((brand) =>
        String(brand.id) === String(id)
          ? { ...brand, ...updates }
          : brand
      )
    );
  };

  const setBrandStatus = (id, status) => {
    updateSellerBrand(id, { status });

    if (status !== "published") {
      const relatedProductIds = sellerProducts
        .filter(
          (product) =>
            String(product.sellerId || product.brandId) === String(id)
        )
        .map((product) => String(product.id));

      setCart((old) =>
        old.filter(
          (item) => !relatedProductIds.includes(String(item.id))
        )
      );
    }
  };

  const addSellerProduct = (product) => {
    const id = `sellerProduct_${Date.now()}`;

    const newProduct = {
      ...product,
      id,
      status: product.status || "draft",
      isSellerProduct: true,
      createdAt: new Date().toISOString(),
    };

    setSellerProducts((old) => [newProduct, ...old]);
    return newProduct;
  };

  const updateSellerProduct = (id, updates) => {
    setSellerProducts((old) =>
      old.map((product) =>
        String(product.id) === String(id)
          ? { ...product, ...updates }
          : product
      )
    );
  };

  const setProductStatus = (id, status) => {
    updateSellerProduct(id, { status });

    if (status !== "published") {
      setCart((old) =>
        old.filter((item) => String(item.id) !== String(id))
      );
    }
  };

  const deleteSellerProduct = (id) => {
    setSellerProducts((old) =>
      old.filter((product) => String(product.id) !== String(id))
    );

    setCart((old) =>
      old.filter((item) => String(item.id) !== String(id))
    );

    setWishlist((old) =>
      old.filter((item) => String(item) !== String(id))
    );

    setRecentlyViewed((old) =>
      old.filter((item) => String(item) !== String(id))
    );

    setReviews((old) =>
      old.filter((review) => String(review.productId) !== String(id))
    );
  };

  const deleteSellerBrand = (id) => {
    const relatedProductIds = sellerProducts
      .filter(
        (product) =>
          String(product.sellerId || product.brandId) === String(id)
      )
      .map((product) => String(product.id));

    setSellerBrands((old) =>
      old.filter((brand) => String(brand.id) !== String(id))
    );

    setPinnedBrands((old) =>
      old.filter((item) => String(item) !== String(id))
    );

    setSellerProducts((old) =>
      old.filter(
        (product) =>
          String(product.sellerId || product.brandId) !== String(id)
      )
    );

    setCart((old) =>
      old.filter(
        (item) => !relatedProductIds.includes(String(item.id))
      )
    );

    setWishlist((old) =>
      old.filter(
        (item) => !relatedProductIds.includes(String(item))
      )
    );

    setRecentlyViewed((old) =>
      old.filter(
        (item) => !relatedProductIds.includes(String(item))
      )
    );

    setReviews((old) =>
      old.filter(
        (review) => !relatedProductIds.includes(String(review.productId))
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        wishlist,
        cart,
        orders,
        recentlyViewed,
        reviews,
        pinnedBrands,
        sellerBrands,
        sellerProducts,
        togglePinnedBrand,
        addRecentlyViewed,
        addProductReview,
        toggleWishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        placeOrder,
        createSellerBrand,
        updateSellerBrand,
        setBrandStatus,
        addSellerProduct,
        updateSellerProduct,
        setProductStatus,
        deleteSellerProduct,
        deleteSellerBrand,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }

  return context;
}
