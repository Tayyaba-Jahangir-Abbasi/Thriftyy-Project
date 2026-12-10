
export const mergeById = (primary = [], secondary = []) => {
  const result = [...primary];

  secondary.forEach((item) => {
    const exists = result.some(
      (existing) => String(existing.id) === String(item.id)
    );

    if (!exists) result.push(item);
  });

  return result;
};

export const isVisibleBrand = (brand) => {
  const status = String(brand?.status || "published")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  return status !== "draft" && status !== "archived";
};

export const isVisibleProduct = (product, allBrands = []) => {
  const status = String(product?.status || "published")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (status === "draft" || status === "archived") {
    return false;
  }

  const brandId = product?.sellerId || product?.brandId;

  if (!brandId) return true;

  const linkedBrand = allBrands.find(
    (brand) => String(brand.id) === String(brandId)
  );

  if (linkedBrand && !isVisibleBrand(linkedBrand)) {
    return false;
  }

  return true;
};

export const isOutOfStock = (product) => {
  const status = String(product?.status || "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  return status === "out_of_stock";
};

