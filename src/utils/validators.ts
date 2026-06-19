import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "./constants";
import { useConfigStore } from "../store/useConfigStore";

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export const validateItemTitle = (title: string): ValidationResult => {
  if (!title || title.trim().length === 0) {
    return { valid: false, message: "请输入物品名称" };
  }
  if (title.trim().length < 2) {
    return { valid: false, message: "物品名称至少2个字符" };
  }
  if (title.trim().length > 50) {
    return { valid: false, message: "物品名称不能超过50个字符" };
  }
  return { valid: true };
};

export const validateItemDescription = (description: string): ValidationResult => {
  if (!description || description.trim().length === 0) {
    return { valid: false, message: "请输入物品描述" };
  }
  if (description.trim().length < 10) {
    return { valid: false, message: "物品描述至少10个字符" };
  }
  if (description.trim().length > 500) {
    return { valid: false, message: "物品描述不能超过500个字符" };
  }
  return { valid: true };
};

export const validateItemPrice = (price: number): ValidationResult => {
  const { maxPrice } = useConfigStore.getState().tradeRules;
  if (isNaN(price) || price === undefined || price === null) {
    return { valid: false, message: "请输入物品价格" };
  }
  if (price < 0) {
    return { valid: false, message: "物品价格不能为负数" };
  }
  if (price > maxPrice) {
    return { valid: false, message: `物品价格不能超过${maxPrice}元` };
  }
  return { valid: true };
};

export const validateItemCategory = (categoryId: string): ValidationResult => {
  if (!categoryId) {
    return { valid: false, message: "请选择物品分类" };
  }
  return { valid: true };
};

export const validateItemStock = (stock: number): ValidationResult => {
  if (isNaN(stock) || stock === undefined || stock === null) {
    return { valid: false, message: "请输入库存数量" };
  }
  if (stock < 1) {
    return { valid: false, message: "库存至少1件" };
  }
  if (stock > 999) {
    return { valid: false, message: "库存不能超过999件" };
  }
  return { valid: true };
};

export const validateImageFile = (file: File): ValidationResult => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      message: `不支持的图片格式，请上传 ${ALLOWED_IMAGE_TYPES.map((t) => t.replace("image/", "")).join("、")} 格式`,
    };
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false, message: `图片大小不能超过 ${MAX_IMAGE_SIZE / 1024 / 1024}MB` };
  }
  return { valid: true };
};

export const validateReviewRating = (rating: number): ValidationResult => {
  if (!rating || rating < 1 || rating > 5) {
    return { valid: false, message: "请选择1-5星评分" };
  }
  return { valid: true };
};

export const validateReviewComment = (comment: string): ValidationResult => {
  if (!comment || comment.trim().length === 0) {
    return { valid: false, message: "请输入评价内容" };
  }
  if (comment.trim().length < 5) {
    return { valid: false, message: "评价内容至少5个字符" };
  }
  return { valid: true };
};
