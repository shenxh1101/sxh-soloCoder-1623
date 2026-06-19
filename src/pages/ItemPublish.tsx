import { useState, useRef, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  X,
  Plus,
  Image as ImageIcon,
  Package,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useItemStore } from "@/store/useItemStore";
import { useConfigStore } from "@/store/useConfigStore";
import { useAuthStore } from "@/store/useAuthStore";
import {
  validateItemTitle,
  validateItemDescription,
  validateItemPrice,
  validateItemCategory,
  validateItemStock,
  validateImageFile,
} from "@/utils/validators";
import { MAX_IMAGES_PER_ITEM, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/utils/constants";

interface FormData {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  stock: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  price?: string;
  categoryId?: string;
  stock?: string;
  images?: string;
}

export default function ItemPublish() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { addItem } = useItemStore();
  const categories = useConfigStore((s) => s.categories.filter((c) => c.active));
  const { currentUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    stock: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [images, setImages] = useState<string[]>([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const selectedCategoryName = categories.find(
    (c) => c.id === formData.categoryId
  )?.name;

  const validateField = (field: keyof FormData): boolean => {
    let validationResult;

    switch (field) {
      case "title":
        validationResult = validateItemTitle(formData.title);
        break;
      case "description":
        validationResult = validateItemDescription(formData.description);
        break;
      case "price":
        validationResult = validateItemPrice(parseFloat(formData.price));
        break;
      case "categoryId":
        validationResult = validateItemCategory(formData.categoryId);
        break;
      case "stock":
        validationResult = validateItemStock(parseInt(formData.stock));
        break;
    }

    if (!validationResult.valid) {
      setErrors((prev) => ({ ...prev, [field]: validationResult.message }));
      return false;
    }

    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
    return true;
  };

  const validateAll = (): boolean => {
    const fields: (keyof FormData)[] = [
      "title",
      "description",
      "price",
      "categoryId",
      "stock",
    ];
    let allValid = true;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid) allValid = false;
    });

    if (images.length === 0) {
      setErrors((prev) => ({ ...prev, images: "请至少上传一张图片" }));
      allValid = false;
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.images;
        return newErrors;
      });
    }

    setTouched({
      title: true,
      description: true,
      price: true,
      categoryId: true,
      stock: true,
    });

    return allValid;
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field);
    }
  };

  const handleBlur = (field: keyof FormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = MAX_IMAGES_PER_ITEM - images.length;
    if (remainingSlots <= 0) {
      setErrors((prev) => ({
        ...prev,
        images: `最多只能上传 ${MAX_IMAGES_PER_ITEM} 张图片`,
      }));
      return;
    }

    const newImages: string[] = [];
    let hasError = false;
    let errorMessage = "";

    Array.from(files).slice(0, remainingSlots).forEach((file) => {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        hasError = true;
        errorMessage = validation.message || "图片校验失败";
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages((prev) => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    });

    if (hasError) {
      setErrors((prev) => ({ ...prev, images: errorMessage }));
    } else {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.images;
        return newErrors;
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (images.length <= 1) {
      setErrors((prev) => ({ ...prev, images: "请至少上传一张图片" }));
    }
  };

  const handleSubmit = () => {
    if (!validateAll()) {
      setShowErrorModal(true);
      return;
    }

    if (!currentUser) {
      showToast("请先登录", "error");
      return;
    }

    addItem({
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      categoryId: formData.categoryId,
      publisherId: currentUser.id,
      images,
      stock: parseInt(formData.stock),
    });

    showToast("物品发布成功，等待审核", "success");
    navigate("/items");
  };

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">发布物品</h1>
          <p className="text-sm text-dark-400 mt-1">填写物品信息，审核通过后即可上架</p>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              物品名称 <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              onBlur={() => handleBlur("title")}
              placeholder="请输入物品名称（2-50字）"
              className={cn(
                "w-full h-11 px-4 rounded-xl border bg-dark-800/50 text-white placeholder:text-dark-500 transition-all focus:outline-none focus:ring-2",
                errors.title
                  ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                  : "border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20"
              )}
            />
            {errors.title && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              物品描述 <span className="text-red-400">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              onBlur={() => handleBlur("description")}
              placeholder="请详细描述物品的使用情况、成色等（10-500字）"
              rows={5}
              className={cn(
                "w-full px-4 py-3 rounded-xl border bg-dark-800/50 text-white placeholder:text-dark-500 transition-all focus:outline-none focus:ring-2 resize-none",
                errors.description
                  ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                  : "border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20"
              )}
            />
            <div className="flex justify-between mt-1.5">
              {errors.description ? (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-dark-500">
                {formData.description.length}/500
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                物品价格 <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400">
                  ¥
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange("price", e.target.value)}
                  onBlur={() => handleBlur("price")}
                  placeholder="0.00"
                  className={cn(
                    "w-full h-11 pl-8 pr-4 rounded-xl border bg-dark-800/50 text-white placeholder:text-dark-500 transition-all focus:outline-none focus:ring-2",
                    errors.price
                      ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                      : "border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20"
                  )}
                />
              </div>
              {errors.price && (
                <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                库存数量 <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Package className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-dark-400" />
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={formData.stock}
                  onChange={(e) => handleChange("stock", e.target.value)}
                  onBlur={() => handleBlur("stock")}
                  placeholder="1-999"
                  className={cn(
                    "w-full h-11 pl-11 pr-4 rounded-xl border bg-dark-800/50 text-white placeholder:text-dark-500 transition-all focus:outline-none focus:ring-2",
                    errors.stock
                      ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                      : "border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20"
                  )}
                />
              </div>
              {errors.stock && (
                <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              物品分类 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowCategoryDropdown(!showCategoryDropdown);
                  setTouched((prev) => ({ ...prev, categoryId: true }));
                }}
                className={cn(
                  "w-full h-11 px-4 rounded-xl border bg-dark-800/50 text-left transition-all focus:outline-none focus:ring-2 flex items-center justify-between",
                  errors.categoryId
                    ? "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                    : "border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20"
                )}
              >
                <span className={selectedCategoryName ? "text-white" : "text-dark-500"}>
                  {selectedCategoryName || "请选择分类"}
                </span>
                <ChevronDown className="h-4 w-4 text-dark-400" />
              </button>
              {showCategoryDropdown && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl border border-white/10 bg-dark-900/95 backdrop-blur-xl shadow-xl z-50 py-1 max-h-60 overflow-y-auto">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        handleChange("categoryId", category.id);
                        setTouched((prev) => ({ ...prev, categoryId: true }));
                        setShowCategoryDropdown(false);
                      }}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-sm transition-colors",
                        formData.categoryId === category.id
                          ? "text-primary-400 bg-primary-500/10"
                          : "text-dark-300 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.categoryId && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.categoryId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              物品图片 <span className="text-red-400">*</span>
            </label>
            <div className="space-y-3">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {images.map((img, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-dark-800 group"
                  >
                    <img
                      src={img}
                      alt={`图片${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-dark-900/80 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {images.length < MAX_IMAGES_PER_ITEM && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-white/15 bg-dark-800/30 flex flex-col items-center justify-center text-dark-400 hover:border-primary-500/50 hover:text-primary-400 hover:bg-primary-500/5 transition-all"
                  >
                    <Plus className="h-8 w-8 mb-1" />
                    <span className="text-xs">添加图片</span>
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES.join(",")}
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="flex items-start gap-2">
                <Upload className="h-4 w-4 text-dark-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-dark-500">
                  支持 {ALLOWED_IMAGE_TYPES.map((t) => t.replace("image/", "")).join("、")} 格式，
                  单张图片不超过 {MAX_IMAGE_SIZE / 1024 / 1024}MB，
                  最多 {MAX_IMAGES_PER_ITEM} 张图片
                </p>
              </div>
              {errors.images && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.images}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 h-12 rounded-xl border border-white/10 bg-dark-800/50 text-white font-medium hover:bg-white/5 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 h-12 rounded-xl bg-primary-500 text-white font-medium hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2"
          >
            <ImageIcon className="h-5 w-5" />
            发布物品
          </button>
        </div>
      </div>

      <Modal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        title="请检查填写内容"
        size="sm"
        footer={
          <button
            onClick={() => setShowErrorModal(false)}
            className="rounded-lg bg-primary-500 text-white px-4 py-2 text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            知道了
          </button>
        }
      >
        <div className="space-y-2">
          {Object.entries(errors).map(([field, message]) => (
            <div key={field} className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-dark-300">{message}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
