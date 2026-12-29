import { useState, useMemo, useEffect } from "react";
import { MERCHANT_DASHBOARD_DATA } from "../merchant/Tample Data/tampleData";
import { MerchantProductsView } from "../components/screen/merchant/MerchantProductsView";
import { MerchantOrdersView } from "../components/screen/merchant/MerchantOrdersView";
import { MerchantAnalyticsView } from "../components/screen/merchant/MerchantAnalyticsView";
import { MerchantEarningsView } from "../components/screen/merchant/MerchantEarningsView";
import { MerchantStoreProfileView } from "../components/screen/merchant/MerchantStoreProfileView";
import { MerchantReviewsView } from "../components/screen/merchant/MerchantReviewsView";
import { MerchantSettingsView } from "../components/screen/merchant/MerchantSettingsView";
import axios from "axios";
import { useLoaderData } from "react-router";

const MerchantDashboardScreen = ({
  onNavigate = () => {},
  onLogout,
  currency = "BDT",
  formatPrice = (bdt) => `৳${Number(bdt || 0).toLocaleString()}`,
  applicationStatus = "approved",
  merchantApplication = {},
  hasCreatedStore = true,
  onStoreProfileChange,
  orders: externalOrders,
  onOrdersChange,
  reviews: externalReviews,
  onReviewsChange,
  requestedNav = null,
}) => {
  const {
    store,
    kpisByPeriod,
    analyticsByPeriod,
    categorySplit,
    bestSellingProducts,
    revenueReports,
  } = MERCHANT_DASHBOARD_DATA;

  // Load Data
  const {
    products: loadedProducts = [],
    storeProfile: loadedStoreProfile = null,
    merchantProfile: loadedMerchantProfile = null,
  } = useLoaderData();

  // console.log(loadedStoreProfile)

  const getStockStatus = (stock) => {
    const quantity = Number(stock);

    if (quantity === 0) return "Out of Stock";
    if (quantity <= 10) return "Low Stock";

    return "In Stock";
  };

  const normalizeProduct = (product) => ({
    ...product,
    id: String(product.id),
    stock: Number(product.stock),
    priceBDT: Number(product.priceBDT ?? product.price),
    status: getStockStatus(product.stock),
  });

  const [products, setProducts] = useState(() =>
    loadedProducts.map(normalizeProduct),
  );

  const normalizeStoreProfile = (profile = {}) => {
    return {
      id: profile.id ?? null,

      name: profile.store_name ?? profile.name ?? "",
      handle: profile.store_handle ?? profile.handle ?? "",

      tagline: profile.tagline ?? "",
      description: profile.description ?? "",

      logoUrl: profile.logo_url ?? profile.logoUrl ?? "",
      bannerUrl: profile.banner_url ?? profile.bannerUrl ?? "",

      contactEmail: profile.contact_email ?? profile.contactEmail ?? "",
      contactPhone: profile.contact_phone ?? profile.contactPhone ?? "",

      supportHours: profile.support_hours ?? profile.supportHours ?? "",

      address: profile.address ?? "",
      city: profile.city ?? "",

      postalCode: profile.postal_code ?? profile.postalCode ?? "",
    };
  };

  const [storeProfile, setStoreProfile] = useState(() =>
    normalizeStoreProfile(loadedStoreProfile),
  );

  const normalizeMerchantProfile = (profile = {}) => ({
    id: profile.id ?? null,
    userId: profile.user_id ?? null,

    ownerName: profile.ownerName ?? profile.full_name ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? profile.mobile_phone ?? "",

    sellerType: profile.sellerType ?? profile.seller_type ?? "",
    nidNumber: profile.nidNumber ?? profile.nid_number ?? "",
    tradeLicense: profile.tradeLicense ?? profile.trade_license_code ?? "",

    status: profile.status ?? "",

    rejectionTitle: profile.rejectionTitle ?? profile.rejection_title ?? null,
    rejectionReason:
      profile.rejectionReason ?? profile.rejection_reason ?? null,
    requiredAction: profile.requiredAction ?? profile.required_action ?? null,

    updatedAt: profile.updatedAt ?? profile.updated_at ?? null,
    reviewedAt: profile.reviewedAt ?? profile.reviewed_at ?? null,
    submittedAt: profile.submittedAt ?? profile.submitted_at ?? null,

    documents: {
      nidFrontUrl:
        profile.documents?.nidFrontUrl ?? profile.nid_front_url ?? "",
      nidBackUrl: profile.documents?.nidBackUrl ?? profile.nid_back_url ?? "",
      ownerPhotoUrl:
        profile.documents?.ownerPhotoUrl ?? profile.owner_photo_url ?? "",
      tradeLicenseDocumentUrl:
        profile.documents?.tradeLicenseDocumentUrl ??
        profile.trade_license_document_url ??
        "",
    },
  });

  const [settings, setSettings] = useState(() =>
    normalizeMerchantProfile(loadedMerchantProfile),
  );

  useEffect(() => {
    setProducts(loadedProducts.map(normalizeProduct));
    setStoreProfile(normalizeStoreProfile(loadedStoreProfile));
    setSettings(normalizeMerchantProfile(loadedMerchantProfile));
  }, [loadedProducts, loadedStoreProfile, loadedMerchantProfile]);

  const updateStoreProfile = (nextProfile) => {
    setStoreProfile(nextProfile);
    onStoreProfileChange?.(nextProfile);
  };

  const [activeNav, setActiveNav] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(true);
  const [period, setPeriod] = useState("30d");
  const [chartMetric, setChartMetric] = useState("revenue");
  const [hoveredBarIndex, setHoveredBarIndex] = useState(null);

  useEffect(() => {
    setIsMobileMenuOpen(activeNav === "dashboard");
  }, [activeNav]);

  useEffect(() => {
    if (requestedNav?.nonce && requestedNav?.section) {
      setActiveNav(
        requestedNav.section === "overview"
          ? "dashboard"
          : requestedNav.section,
      );
      setSelectedOrder(null);
    }
  }, [requestedNav?.nonce, requestedNav?.section]);

  const [internalOrders, setInternalOrders] = useState(
    MERCHANT_DASHBOARD_DATA.recentOrders,
  );
  const orders = externalOrders ?? internalOrders;
  const setOrders = (updater) => {
    const next = typeof updater === "function" ? updater(orders) : updater;
    setInternalOrders(next);
    onOrdersChange?.(next);
  };
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  // const products = externalProducts ?? internalProducts;
  // const setProducts = (updater) => {
  //   const next = typeof updater === "function" ? updater(products) : updater;
  //   setInternalProducts(next);
  //   onProductsChange?.(next);
  // };
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isPublicStoreOpen, setIsPublicStoreOpen] = useState(false);
  const [newProductImageError, setNewProductImageError] = useState(false);
  const [productErrors, setProductErrors] = useState({});
  const [productSubmitError, setProductSubmitError] = useState("");
  const [newProduct, setNewProduct] = useState({
    name: "",
    sku: "",
    category: "Audio Tech",
    priceBDT: "",
    stock: "",
    listingStatus: "Active",
    imageUrl: "",
    description: "",
  });

  const [earnings, setEarnings] = useState(MERCHANT_DASHBOARD_DATA.earnings);
  const [internalReviews, setInternalReviews] = useState(
    MERCHANT_DASHBOARD_DATA.reviews,
  );
  const reviews = externalReviews ?? internalReviews;
  const setReviews = (updater) => {
    const next = typeof updater === "function" ? updater(reviews) : updater;
    setInternalReviews(next);
    onReviewsChange?.(next);
  };

  const [bannerMessage, setBannerMessage] = useState("");

  const baseKpis = kpisByPeriod[period];
  const extraProductsCount =
    products.length - MERCHANT_DASHBOARD_DATA.inventoryProducts.length;
  const currentTotalProducts = Math.max(
    0,
    baseKpis.totalProducts + extraProductsCount,
  );
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= 10,
  ).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "Pending",
  ).length;
  const unrepliedReviewsCount = reviews.filter((r) => !r.reply).length;

  const chartSeries = analyticsByPeriod[period];

  const maxChartValue = useMemo(() => {
    const values = chartSeries.map((item) =>
      chartMetric === "revenue" ? item.revenueBDT : item.orders,
    );
    return Math.max(...values, 1);
  }, [chartSeries, chartMetric]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        orderStatusFilter === "All" || order.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.product.toLowerCase().includes(q) ||
        order.sku.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleOrderStatusChange = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => ({ ...prev, status: nextStatus }));
    }
    setBannerMessage(`Order ${orderId} updated to ${nextStatus}.`);
  };

  // Stock Update - Changing Stock
  const handleAdjustStock = async (productId, delta) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setBannerMessage("Your session has expired. Please log in again.");
        return;
      }

      const response = await axios.patch(
        `http://localhost:3000/api/merchant/products/${productId}/stock`,
        { change: delta },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedProduct = response.data.product;

      setProducts((prev) =>
        prev.map((product) =>
          String(product.id) === String(updatedProduct.id)
            ? {
                ...product,
                stock: Number(updatedProduct.stock),
                status: updatedProduct.status,
                listingStatus: updatedProduct.listingStatus,
              }
            : product,
        ),
      );

      setBannerMessage("Stock quantity updated successfully.");
    } catch (error) {
      console.error("Stock update error:", error.response?.data);

      setBannerMessage(
        error.response?.data?.message || "Failed to update stock quantity.",
      );
    }
  };

  // Update Listing Status - Changing
  const handleToggleListingStatus = async (productId, listingStatus) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setBannerMessage("Your session has expired. Please log in again.");
        return;
      }

      const response = await axios.patch(
        `http://localhost:3000/api/merchant/products/${productId}/status`,
        { listingStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      // console.log(response.data);

      const updatedProduct = response.data.product;

      setProducts((prev) => {
        const updatedProducts = prev.map((product) => {
          if (String(product.id) === String(updatedProduct.id)) {
            return {
              ...product,
              listingStatus: updatedProduct.listingStatus,
            };
          }

          return product;
        });

        return updatedProducts;
      });

      setBannerMessage(
        `Product status updated to ${updatedProduct.listingStatus}.`,
      );
    } catch (error) {
      console.error("Failed to update listing status:", error.response?.data);

      setBannerMessage(
        error.response?.data?.message || "Failed to update product status.",
      );
    }
  };

  // Updated Product - Edit

  const handleEditProduct = async (updatedProduct) => {
    // Frontend validation
    const errors = validateProduct(
      updatedProduct,
      Boolean(updatedProduct.imageBroken),
    );

    setProductErrors(errors);

    const errorCount = Object.keys(errors).length;

    if (errorCount > 0) {
      setProductSubmitError(
        `Please fix the ${errorCount} highlighted field${
          errorCount === 1 ? "" : "s"
        } above before saving.`,
      );
      return false;
    }

    // Authentication
    const token = localStorage.getItem("token");

    if (!token) {
      setProductSubmitError("Your session has expired. Please log in again.");
      return false;
    }

    // Prepare updated product data
    const stockNum = Number(updatedProduct.stock);

    const payload = {
      productName: updatedProduct.name.trim(),
      sku: updatedProduct.sku.trim().toUpperCase(),
      category: updatedProduct.category,
      price: Number(updatedProduct.priceBDT),
      stockQuantity: stockNum,
      description: (updatedProduct.description || "").trim(),
      imageUrl: (updatedProduct.imageUrl || "").trim(),
      listingStatus: updatedProduct.listingStatus || "Draft",
    };

    try {
      setProductSubmitError("");

      // Send update request to backend
      const response = await axios.patch(
        `http://localhost:3000/api/merchant/products/${updatedProduct.id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const savedProduct = response.data.product;

      if (!savedProduct) {
        throw new Error(
          "Product updated, but the server returned no product data.",
        );
      }

      // Normalize backend response
      const updated = {
        id: String(savedProduct.id),
        name: savedProduct.name ?? savedProduct.productName,
        sku: savedProduct.sku,
        category: savedProduct.category,
        priceBDT: Number(savedProduct.priceBDT ?? savedProduct.price),
        stock: Number(savedProduct.stock ?? savedProduct.stockQuantity),
        sold30d: Number(savedProduct.sold30d ?? 0),

        status: getStockStatus(
          savedProduct.stock ?? savedProduct.stockQuantity,
        ),

        listingStatus: savedProduct.listingStatus,
        imageUrl: savedProduct.imageUrl || "",
        description: savedProduct.description || "",
      };

      // Update React state after successful backend update
      setProducts((prev) =>
        prev.map((product) =>
          String(product.id) === String(updated.id)
            ? { ...product, ...updated }
            : product,
        ),
      );

      // Clear errors and show success
      setProductErrors({});
      setProductSubmitError("");

      setBannerMessage(`Product "${updated.name}" updated successfully.`);

      return true;
    } catch (error) {
      console.error("Update product error:", error.response?.data || error);

      const statusCode = error.response?.status;
      const responseData = error.response?.data;

      if (statusCode === 401) {
        setProductSubmitError("Your session has expired. Please log in again.");
      } else if (statusCode === 403) {
        setProductSubmitError("You are not authorized to update this product.");
      } else if (statusCode === 404) {
        setProductSubmitError("Product not found. It may have been removed.");
      } else if (statusCode === 409) {
        setProductErrors((prev) => ({
          ...prev,
          sku: responseData?.message || "This SKU already exists.",
        }));

        setProductSubmitError("Please use a different SKU.");
      } else if (responseData?.errors?.length) {
        const fieldMap = {
          productName: "name",
          imageUrl: "imageUrl",
          sku: "sku",
          price: "priceBDT",
          stockQuantity: "stock",
          description: "description",
        };

        const backendErrors = {};
        const otherMessages = [];

        responseData.errors.forEach(({ field, message }) => {
          const formField = fieldMap[field];

          if (formField) {
            backendErrors[formField] ??= message;
          } else {
            otherMessages.push(message);
          }
        });

        setProductErrors((prev) => ({
          ...prev,
          ...backendErrors,
        }));

        setProductSubmitError(
          otherMessages.length
            ? otherMessages.join(" ")
            : "Please correct the highlighted fields.",
        );
      } else {
        setProductSubmitError(
          responseData?.message ||
            error.message ||
            "Unable to update product. Please try again.",
        );
      }

      return false;
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setBannerMessage("Your session has expired. Please log in again.");
        return;
      }

      const response = await axios.delete(
        `http://localhost:3000/api/merchant/products/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        setProducts((prev) =>
          prev.filter((p) => String(p.id) !== String(productId)),
        );

        setBannerMessage(
          `Removed "${response.data.product.name}" from catalog.`,
        );
      }
    } catch (error) {
      console.error("Delete product error:", error);

      setBannerMessage(
        error.response?.data?.message || "Failed to delete product.",
      );
    }
  };

  const handleNewProductImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProductErrors((prev) => ({
        ...prev,
        imageUrl: "Please select a valid image file (PNG, JPG, WebP, or GIF).",
      }));
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewProduct((prev) => ({ ...prev, imageUrl: reader.result }));
        setNewProductImageError(false);
        setProductErrors((prev) => ({ ...prev, imageUrl: undefined }));
        setProductSubmitError("");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateNewProductField = (field, value) => {
    setNewProduct((prev) => ({ ...prev, [field]: value }));
    if (productErrors[field]) {
      setProductErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (productSubmitError) {
      setProductSubmitError("");
    }
  };

  const handleOpenAddProductModal = () => {
    setProductErrors({});
    setProductSubmitError("");
    setNewProductImageError(false);
    setIsAddProductOpen(true);
  };

  const handleCloseAddProductModal = () => {
    setProductErrors({});
    setProductSubmitError("");
    setNewProductImageError(false);
    setIsAddProductOpen(false);
  };

  const clearProductFieldError = (field) => {
    if (field && productErrors[field]) {
      setProductErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (productSubmitError) {
      setProductSubmitError("");
    }
  };

  const resetProductErrors = () => {
    setProductErrors({});
    setProductSubmitError("");
  };

  const validateProduct = (product, isImageBroken = false) => {
    const errors = {};
    const trimmedName = (product.name || "").trim();
    const sku = (product.sku || "").trim();
    const rawPrice = String(product.priceBDT ?? "").trim();
    const price = Number(rawPrice);
    const rawStock = String(product.stock ?? "").trim();
    const stock = Number(rawStock);
    const imageUrl = (product.imageUrl || "").trim();
    const description = (product.description || "").trim();

    if (!trimmedName) {
      errors.name = "Product title is required.";
    } else if (trimmedName.length < 3) {
      errors.name = "Product title must be at least 3 characters.";
    } else if (trimmedName.length > 150) {
      errors.name = "Product title cannot exceed 150 characters.";
    }

    if (!sku) {
      errors.sku = "SKU code is required.";
    } else if (sku.length < 3 || sku.length > 50) {
      errors.sku = "SKU must be between 3 and 50 characters.";
    } else if (!/^[A-Za-z0-9_-]+$/.test(sku)) {
      errors.sku =
        "Use only letters, numbers, hyphens (-), or underscores (_).";
    } else if (
      products.some(
        (p) =>
          String(p.id) !== String(product.id ?? "") &&
          p.sku.toLowerCase() === sku.toLowerCase(),
      )
    ) {
      errors.sku = `SKU "${sku.toUpperCase()}" already exists in your catalog.`;
    }

    if (rawPrice === "") {
      errors.priceBDT = "Price is required.";
    } else if (!Number.isFinite(price) || price <= 0) {
      errors.priceBDT = "Enter a price greater than 0.";
    }

    if (rawStock === "") {
      errors.stock = "Stock count is required.";
    } else if (!Number.isInteger(stock) || stock < 0) {
      errors.stock = "Enter a whole number of 0 or more.";
    }

    if (!imageUrl) {
      errors.imageUrl = "Product image is required.";
    }
    if (imageUrl) {
      const isDataImage =
        /^data:image\/(jpeg|jpg|png|webp|gif|svg\+xml);base64,/i.test(imageUrl);
      let isValidUrl = false;
      try {
        const parsed = new URL(imageUrl);
        isValidUrl = ["http:", "https:"].includes(parsed.protocol);
      } catch {
        isValidUrl = false;
      }

      if (!isValidUrl && !isDataImage) {
        errors.imageUrl =
          "Enter a valid HTTP/HTTPS image URL or upload a picture.";
      } else if (isImageBroken) {
        errors.imageUrl =
          "Could not load image from this URL. Check the link or upload a file.";
      }
    }

    if (!description) {
      errors.description = "Product description is required.";
    } else if (description.length < 10) {
      errors.description = `Add at least ${10 - description.length} more character${10 - description.length === 1 ? "" : "s"} (min. 10).`;
    } else if (description.length > 2000) {
      errors.description = "Description cannot exceed 2000 characters.";
    }

    return errors;
  };

  const [isAddingProduct, setIsAddingProduct] = useState(false);
  // Add New Product
  const handleAddProduct = async (e) => {
    e.preventDefault();

    // Frontend validation
    const errors = validateProduct(newProduct, newProductImageError);
    setProductErrors(errors);

    const errorCount = Object.keys(errors).length;

    if (errorCount > 0) {
      setProductSubmitError(
        `Please fix the ${errorCount} highlighted field${
          errorCount === 1 ? "" : "s"
        } above before saving.`,
      );
      return;
    }

    // Check authentication
    const token = localStorage.getItem("token");

    if (!token) {
      setBannerMessage("Your session has expired. Please log in again.");
      return;
    }

    // Prevent duplicate submission
    if (isAddingProduct) return;

    setIsAddingProduct(true);
    setProductSubmitError("");

    try {
      // 4. Prepare request body using backend validator field names
      const payload = {
        productName: newProduct.name.trim(),
        imageUrl: newProduct.imageUrl.trim(),
        sku: newProduct.sku.trim().toUpperCase(),
        category: newProduct.category,
        price: Number(newProduct.priceBDT),
        stockQuantity: Number(newProduct.stock),
        description: newProduct.description.trim(),
        listingStatus: newProduct.listingStatus || "Draft",
      };

      // 5. Send product to backend
      const response = await axios.post(
        "http://localhost:3000/api/merchant/products",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      // 6. Get the saved product from PostgreSQL response
      const savedProduct = response.data.product;

      if (!savedProduct) {
        throw new Error(
          "Product was saved, but the server returned no product data.",
        );
      }

      // 7. Map backend fields to your existing frontend structure
      const created = {
        id: savedProduct.id,
        name: savedProduct.name ?? savedProduct.productName,
        sku: savedProduct.sku,
        category: savedProduct.category,
        priceBDT: Number(savedProduct.priceBDT ?? savedProduct.price),
        stock: Number(savedProduct.stock ?? savedProduct.stockQuantity),
        sold30d: Number(savedProduct.sold30d ?? 0),
        status:
          Number(savedProduct.stock ?? savedProduct.stockQuantity) === 0
            ? "Out of Stock"
            : Number(savedProduct.stock ?? savedProduct.stockQuantity) <= 10
              ? "Low Stock"
              : "In Stock",
        listingStatus: savedProduct.listingStatus || "Active",
        imageUrl: savedProduct.imageUrl || "",
        description: savedProduct.description || "",
      };

      // 8. Update UI only after successful backend response
      setProducts((prev) => [created, ...prev]);

      // 9. Reset form
      setNewProduct({
        name: "",
        sku: "",
        category: "Audio Tech",
        priceBDT: "",
        stock: "",
        listingStatus: "Active",
        imageUrl: "",
        description: "",
      });

      setProductErrors({});
      setProductSubmitError("");
      setNewProductImageError(false);
      setIsAddProductOpen(false);

      setBannerMessage(`Product "${created.name}" added successfully.`);
    } catch (error) {
      // console.error("Create product error:", error);

      const statusCode = error.response?.status;
      const responseData = error.response?.data;

      if (statusCode === 401) {
        setProductSubmitError("Your session has expired. Please log in again.");
      } else if (statusCode === 403) {
        setProductSubmitError(
          "Your merchant account is not authorized to add products.",
        );
      } else if (statusCode === 409) {
        setProductErrors((prev) => ({
          ...prev,
          sku: responseData?.message || "This SKU already exists.",
        }));
        setProductSubmitError("Please use a different SKU.");
      } else if (responseData?.errors?.length) {
        const fieldMap = {
          productName: "name",
          imageUrl: "imageUrl",
          sku: "sku",
          price: "priceBDT",
          stockQuantity: "stock",
          description: "description",
        };

        const backendErrors = {};
        const otherMessages = [];

        responseData.errors.forEach(({ field, message }) => {
          const formField = fieldMap[field];

          if (formField) {
            backendErrors[formField] ??= message; // keep the first error per field
          } else {
            otherMessages.push(message);
          }
        });

        setProductErrors((prev) => ({ ...prev, ...backendErrors }));

        setProductSubmitError(
          otherMessages.length
            ? otherMessages.join(" ")
            : "Please correct the highlighted fields.",
        );
      } else {
        setProductSubmitError(
          responseData?.message ||
            error.message ||
            "Unable to add product. Please try again.",
        );
      }
    } finally {
      setIsAddingProduct(false);
    }
  };

  const handleRequestWithdrawal = ({ amountBDT, method, note }) => {
    const newReqId = `WDR-${Math.floor(4110 + Math.random() * 800)}`;
    const newTxnId = `TXN-${Math.floor(98500 + Math.random() * 400)}`;
    const todayLabel = "13 Nov 2026";
    setEarnings((prev) => ({
      ...prev,
      availableBalanceBDT: Math.max(0, prev.availableBalanceBDT - amountBDT),
      withdrawalRequests: [
        {
          id: newReqId,
          date: todayLabel,
          method,
          amountBDT,
          status: "Processing",
        },
        ...prev.withdrawalRequests,
      ],
      transactions: [
        {
          id: newTxnId,
          date: todayLabel,
          description: note
            ? `Withdrawal (${note}) · ${method}`
            : `Withdrawal Request · ${method}`,
          type: "Withdrawal",
          amountBDT: -amountBDT,
          status: "Processing",
        },
        ...prev.transactions,
      ],
    }));
    setBannerMessage(
      `Withdrawal request ${newReqId} for ${formatPrice(amountBDT)} submitted.`,
    );
  };

  // Update Store Profile
  const handleSaveStoreProfile = async (updatedProfile) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      console.log("Updated Data:", updatedProfile);

      const response = await axios.put(
        "http://localhost:3000/api/merchant/store/profile",
        updatedProfile,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      // Update frontend state after successful backend response
      updateStoreProfile(response.data.store);

      setBannerMessage(`Store profile "${response.data.store.name}" saved.`);

      return response.data;
    } catch (error) {
      console.error(
        "Store Profile Update Error:",
        error.response?.data || error.message,
      );

      throw error;
    }
  };

  const handleSaveReviewReply = (reviewId, replyText) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, reply: replyText } : r)),
    );
    setBannerMessage("Public reply published to customer review.");
  };

  // Merchant Name and Phone Number Update
  const handleSaveSettings = async (updatedSettings, message) => {
    
    // console.log("Updated Setting:", updatedSettings)

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setBannerMessage("Session expired. Please log in again.");
        return;
      }

      const response = await axios.patch(
        "http://localhost:3000/api/merchant/profile",
        {
          ownerName: updatedSettings.ownerName,
          phone: updatedSettings.phone,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.data.success) {
        // Update frontend settings with backend response
        setSettings((prev) => ({
          ...prev,
          ownerName: response.data.user.ownerName,
          phone: response.data.user.phone,
        }));

        setBannerMessage(
          message || "Merchant account information updated successfully.",
        );
      }
    } catch (error) {
      console.error(
        "Update merchant settings error:",
        error.response?.data || error,
      );

      setBannerMessage(
        error.response?.data?.message ||
          "Failed to update merchant account information.",
      );
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Destination",
      "Product",
      "SKU",
      "Items",
      "Amount (BDT)",
      "Payment",
      "Date",
      "Status",
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      `"${o.customer}"`,
      `"${o.destination}"`,
      `"${o.product}"`,
      o.sku,
      o.itemsCount,
      o.amountBDT,
      `"${o.paymentMethod}"`,
      `"${o.date}"`,
      o.status,
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `sonichub-orders-${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBannerMessage(`Exported ${filteredOrders.length} orders to CSV.`);
  };

  const formatCompactCurrency = (bdt) => {
    const val = currency === "USD" ? Math.round(bdt / 120) : bdt;
    const sym = currency === "USD" ? "$" : "৳";
    if (val >= 1000000) return `${sym}${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${sym}${Math.round(val / 1000)}k`;
    return `${sym}${val}`;
  };

  const renderStatusLabel = (status) => {
    const map = {
      Delivered: {
        icon: "check_circle",
        color: "text-emerald-600 dark:text-emerald-400",
      },
      Completed: {
        icon: "check_circle",
        color: "text-emerald-600 dark:text-emerald-400",
      },
      Settled: {
        icon: "check_circle",
        color: "text-emerald-600 dark:text-emerald-400",
      },
      Shipped: {
        icon: "local_shipping",
        color: "text-primary",
      },
      Processing: {
        icon: "inventory_2",
        color: "text-sky-600 dark:text-sky-400",
      },
      "Pending Settlement": {
        icon: "schedule",
        color: "text-amber-600 dark:text-amber-400",
      },
      Pending: {
        icon: "schedule",
        color: "text-amber-600 dark:text-amber-400",
      },
      Disputed: {
        icon: "error",
        color: "text-error",
      },
      Cancelled: {
        icon: "cancel",
        color: "text-error",
      },
      "In Stock": {
        icon: "check_circle",
        color: "text-emerald-600 dark:text-emerald-400",
      },
      "Low Stock": {
        icon: "warning",
        color: "text-amber-600 dark:text-amber-400",
      },
      "Out of Stock": {
        icon: "cancel",
        color: "text-error",
      },
    };
    const cfg = map[status] || {
      icon: "info",
      color: "text-on-surface-variant",
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${cfg.color}`}
      >
        <span className="material-symbols-outlined text-sm">{cfg.icon}</span>
        <span>{status}</span>
      </span>
    );
  };

  const sidebarItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      sublabel: "Store overview and metrics",
      icon: "dashboard",
    },
    {
      id: "products",
      label: "My Products",
      sublabel: "Catalog, pricing and stock",
      icon: "inventory_2",
      count: products.length,
    },
    {
      id: "orders",
      label: "Orders",
      sublabel: "Fulfillment and order status",
      icon: "receipt_long",
      count: pendingOrdersCount || undefined,
    },
    {
      id: "analytics",
      label: "Sales & Analytics",
      sublabel: "Revenue trends and insights",
      icon: "monitoring",
    },
    {
      id: "earnings",
      label: "Earnings & Payments",
      sublabel: "Available balance and payouts",
      icon: "account_balance_wallet",
    },
    {
      id: "profile",
      label: "Store Profile",
      sublabel: "Branding, logo and storefront",
      icon: "storefront",
    },
    {
      id: "reviews",
      label: "Reviews & Ratings",
      sublabel: "Customer feedback and replies",
      icon: "star",
      count: unrepliedReviewsCount || undefined,
    },
    {
      id: "settings",
      label: "Settings",
      sublabel: "Seller account and alerts",
      icon: "settings",
    },
  ];

  const activeSidebarItem =
    sidebarItems.find((item) => item.id === activeNav) || sidebarItems[0];

  const handleMobileNavSelect = (itemId) => {
    setActiveNav(itemId);
    setIsMobileMenuOpen(false);
  };

  const sectionMeta = {
    dashboard: { title: "Dashboard", crumb: "Dashboard" },
    products: { title: "My Products", crumb: "My Products" },
    orders: { title: "Orders", crumb: "Orders" },
    analytics: { title: "Sales & Analytics", crumb: "Sales & Analytics" },
    earnings: { title: "Earnings & Payments", crumb: "Earnings & Payments" },
    profile: { title: "Store Profile", crumb: "Store Profile" },
    reviews: { title: "Reviews & Ratings", crumb: "Reviews & Ratings" },
    settings: { title: "Settings", crumb: "Settings" },
  };

  const periodLabels = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "12m": "Last 12 Months",
  };

  const activePoint =
    hoveredBarIndex !== null && chartSeries[hoveredBarIndex]
      ? chartSeries[hoveredBarIndex]
      : chartSeries[chartSeries.length - 1];

  if (
    activeNav === "settings" &&
    (!hasCreatedStore || applicationStatus !== "approved")
  ) {
    return (
      <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
              <span>NexusMarket Seller</span>
              <span aria-hidden="true">/</span>
              <span className="truncate">
                {merchantApplication?.ownerName ||
                  settings.ownerName ||
                  "Merchant Account"}
              </span>
              <span aria-hidden="true">/</span>
              <span className="text-on-surface font-medium">
                {requestedNav?.settingsTab === "account"
                  ? "My Account"
                  : "Account Settings"}
              </span>
            </div>
            <h1 className="font-headline-lg text-2xl font-bold text-on-surface tracking-tight">
              {requestedNav?.settingsTab === "account"
                ? "My Account"
                : "Account Settings"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav("dashboard")}
              className="px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:bg-surface-container-low text-xs font-medium text-on-surface transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">
                dashboard
              </span>
              <span>Merchant Overview</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("create-store-profile")}
              className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">
                add_business
              </span>
              <span>Create Store Profile</span>
            </button>
          </div>
        </div>

        {bannerMessage && (
          <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-3">
            <span>{bannerMessage}</span>
            <button
              type="button"
              onClick={() => setBannerMessage("")}
              className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        )}

        <MerchantSettingsView
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onNotify={(msg) => setBannerMessage(msg)}
          requestedTab={requestedNav?.settingsTab}
          requestedTabNonce={requestedNav?.nonce}
        />
      </div>
    );
  }

  const publishedStoreProducts = products.filter(
    (p) => (p.listingStatus || "Active") === "Active",
  );

  return (
    <div className="w-full max-w-[1440px] mx-auto px-gutter py-space-lg">
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-start">
        {/* Recommended Merchant Sidebar (240px desktop, compact bar on mobile) */}
        <aside className="w-full lg:w-64 shrink-0 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3.5 lg:gap-4">
          {/* Brand & Store Identity */}
          <div className="pb-3 lg:pb-4 border-b border-outline-variant/40">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-primary tracking-tight">
                NexusMarket Seller
              </p>
              <div className="lg:hidden flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPublicStoreOpen(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-outline-variant/70 hover:border-primary text-[11px] font-medium text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xs">
                    open_in_new
                  </span>
                  <span>Store</span>
                </button>
                <button
                  type="button"
                  onClick={() => (onLogout ? onLogout() : onNavigate("signin"))}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-medium text-error hover:bg-error/5 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xs">
                    logout
                  </span>
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 mt-2 lg:mt-2.5">
              <div className="flex items-center gap-3 min-w-0">
                {storeProfile.logoUrl ? (
                  <img
                    src={storeProfile.logoUrl}
                    alt={`${storeProfile.name} logo`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-10 h-10 rounded-xl object-cover border border-outline-variant/40 shrink-0 bg-surface-container-low"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold text-xs shrink-0">
                    {storeProfile.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-on-surface truncate">
                    {storeProfile.name}
                  </h2>
                  <p className="text-xs text-on-surface-variant truncate">
                    {store.tier}
                  </p>
                </div>
              </div>

              <div className="lg:hidden text-right shrink-0">
                <span className="block text-[10px] text-on-surface-variant">
                  Balance
                </span>
                <span className="text-xs font-bold font-mono tabular-nums text-on-surface">
                  {formatPrice(earnings.availableBalanceBDT)}
                </span>
              </div>
            </div>

            <div className="hidden lg:flex mt-3 items-center gap-2 text-xs text-on-surface-variant tabular-nums">
              <span>Rating {store.rating}/5</span>
              <span aria-hidden="true">·</span>
              <span>{store.fulfillmentRate} on-time</span>
            </div>
            <button
              type="button"
              onClick={() => setIsPublicStoreOpen(true)}
              className="hidden lg:flex mt-3 w-full py-1.5 px-3 rounded-xl border border-outline-variant/70 hover:border-primary text-xs font-medium text-on-surface hover:text-primary transition-colors items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">
                open_in_new
              </span>
              <span>View Public Store Page</span>
            </button>
          </div>

          {/* Seller Navigation (Mobile native vertical menu + Desktop sidebar) */}
          <div className="space-y-2.5">
            <div className="px-1 lg:px-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-on-surface-variant">
                Store Navigation
              </p>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-merchant-nav-list"
                className="lg:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-container transition-colors py-1 px-1.5 rounded-lg cursor-pointer"
              >
                <span>{isMobileMenuOpen ? "Hide menu" : "All sections"}</span>
                <span
                  className={`material-symbols-outlined text-sm transition-transform duration-200 ${
                    isMobileMenuOpen ? "rotate-180" : ""
                  }`}
                >
                  expand_more
                </span>
              </button>
            </div>

            {/* Mobile Native Vertical Navigation (< lg) — Zero horizontal scroll */}
            <div className="lg:hidden space-y-2">
              {!isMobileMenuOpen && (
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(true)}
                  aria-expanded={false}
                  aria-controls="mobile-merchant-nav-list"
                  className="w-full min-h-[52px] px-3 py-2.5 rounded-xl bg-surface-container-low/80 hover:bg-surface-container-low border border-outline-variant/50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">
                        {activeSidebarItem.icon}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-on-surface truncate">
                        {activeSidebarItem.label}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant truncate mt-0.5">
                        {activeSidebarItem.sublabel}
                      </span>
                    </span>
                  </span>

                  <span className="flex items-center gap-2 shrink-0">
                    {activeSidebarItem.count !== undefined && (
                      <span className="font-mono text-xs font-bold tabular-nums text-primary">
                        {activeSidebarItem.count}
                      </span>
                    )}
                    <span className="material-symbols-outlined text-lg text-on-surface-variant">
                      expand_more
                    </span>
                  </span>
                </button>
              )}

              {isMobileMenuOpen && (
                <nav
                  id="mobile-merchant-nav-list"
                  aria-label="Mobile NexusMarket Seller Navigation"
                  className="rounded-xl border border-outline-variant/50 bg-surface-container-low/40 divide-y divide-outline-variant/40 overflow-hidden"
                >
                  {sidebarItems.map((item) => {
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleMobileNavSelect(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={`w-full min-h-[50px] px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-surface-container-low active:bg-surface-container-low/80 text-on-surface"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0 flex-1">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container-lowest border border-outline-variant/50 text-on-surface-variant"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {item.icon}
                            </span>
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block text-xs leading-snug truncate ${
                                isActive
                                  ? "font-bold text-primary"
                                  : "font-semibold text-on-surface"
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="block text-[11px] text-on-surface-variant truncate">
                              {item.sublabel}
                            </span>
                          </span>
                        </span>

                        <span className="flex items-center gap-1.5 shrink-0">
                          {item.count !== undefined && (
                            <span
                              className={`font-mono text-xs tabular-nums ${
                                isActive
                                  ? "text-primary font-bold"
                                  : "text-on-surface-variant font-semibold"
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                          <span
                            className={`material-symbols-outlined text-base ${
                              isActive ? "text-primary" : "text-outline"
                            }`}
                          >
                            chevron_right
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Desktop Sidebar Navigation (lg+) */}
            <nav
              className="hidden lg:flex lg:flex-col gap-1"
              aria-label="NexusMarket Seller Navigation"
            >
              {sidebarItems.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-base">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? "text-primary font-bold" : "text-outline"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Payout Quick Snapshot & Logout (Desktop sidebar) */}
          <div className="hidden lg:flex pt-4 border-t border-outline-variant/40 flex-col gap-2">
            <div className="pb-2">
              <span className="text-xs text-on-surface-variant">
                Available Balance
              </span>
              <p className="text-lg font-bold text-on-surface font-mono tabular-nums mt-0.5">
                {formatPrice(earnings.availableBalanceBDT)}
              </p>
              <p className="text-[11px] text-outline mt-0.5">
                Next payout · {store.nextPayoutDate}
              </p>
            </div>

            <button
              type="button"
              onClick={() => (onLogout ? onLogout() : onNavigate("signin"))}
              className="w-full py-2.5 px-3 rounded-xl border border-outline-variant/60 hover:border-error text-xs font-medium text-error hover:bg-error/5 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">
                logout
              </span>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Control Panel Viewport */}
        <main className="flex-1 min-w-0 w-full flex flex-col gap-6">
          {/* Top Bar Contract: Breadcrumb on left, primary actions on right */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-on-surface-variant mb-1">
                <span>NexusMarket Seller</span>
                <span aria-hidden="true">/</span>
                <span className="truncate">{storeProfile.name}</span>
                <span aria-hidden="true">/</span>
                <span className="text-on-surface font-medium">
                  {sectionMeta[activeNav]?.crumb}
                </span>
              </div>
              <h1 className="font-headline-lg text-xl sm:text-2xl font-bold text-on-surface tracking-tight">
                {sectionMeta[activeNav]?.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
              {activeNav === "dashboard" && (
                <div className="flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl">
                  {["7d", "30d", "12m"].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPeriod(key);
                        setHoveredBarIndex(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        period === key
                          ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {key === "7d"
                        ? "7 Days"
                        : key === "30d"
                          ? "30 Days"
                          : "12 Months"}
                    </button>
                  ))}
                </div>
              )}

              {(activeNav === "dashboard" || activeNav === "orders") && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-4 py-2 rounded-xl border border-outline-variant/70 bg-surface-container-lowest hover:bg-surface-container-low text-xs font-medium text-on-surface transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    download
                  </span>
                  <span>Export CSV</span>
                </button>
              )}

              {(activeNav === "dashboard" || activeNav === "products") && (
                <button
                  type="button"
                  onClick={handleOpenAddProductModal}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    add
                  </span>
                  <span>Add Product</span>
                </button>
              )}
            </div>
          </header>

          {/* Action Feedback Banner */}
          {bannerMessage && (
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-xs text-on-surface">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-secondary">
                  check_circle
                </span>
                <span>{bannerMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerMessage("")}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer px-2 py-0.5"
                aria-label="Dismiss message"
              >
                ✕
              </button>
            </div>
          )}

          {/* 1. DASHBOARD OVERVIEW */}
          {activeNav === "dashboard" && (
            <>
              <section
                aria-label="Key store performance metrics"
                className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
              >
                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center justify-between gap-1 text-xs text-on-surface-variant">
                    <span className="font-medium truncate">Total Revenue</span>
                    <span className="material-symbols-outlined text-lg text-primary shrink-0">
                      payments
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-price-display text-lg sm:text-2xl font-bold text-on-surface font-mono tabular-nums tracking-tight truncate">
                      {formatPrice(baseKpis.totalRevenueBDT)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs tabular-nums">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-sm">
                          trending_up
                        </span>
                        {baseKpis.revenueDelta}
                      </span>
                      <span className="text-outline">·</span>
                      <span className="text-on-surface-variant">
                        {periodLabels[period]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center justify-between gap-1 text-xs text-on-surface-variant">
                    <span className="font-medium truncate">Total Sales</span>
                    <span className="material-symbols-outlined text-lg text-secondary shrink-0">
                      sell
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-price-display text-lg sm:text-2xl font-bold text-on-surface font-mono tabular-nums tracking-tight truncate">
                      {baseKpis.totalSales.toLocaleString()} units
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs tabular-nums">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-sm">
                          trending_up
                        </span>
                        {baseKpis.salesDelta}
                      </span>
                      <span className="text-outline">·</span>
                      <span className="text-on-surface-variant">
                        Conv. {baseKpis.conversionRate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center justify-between gap-1 text-xs text-on-surface-variant">
                    <span className="font-medium truncate">Total Orders</span>
                    <span className="material-symbols-outlined text-lg text-primary shrink-0">
                      shopping_bag
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-price-display text-lg sm:text-2xl font-bold text-on-surface font-mono tabular-nums tracking-tight truncate">
                      {baseKpis.totalOrders.toLocaleString()}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs tabular-nums">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-sm">
                          trending_up
                        </span>
                        {baseKpis.ordersDelta}
                      </span>
                      <span className="text-outline">·</span>
                      <span className="text-on-surface-variant">
                        AOV {formatPrice(baseKpis.avgOrderValueBDT)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center justify-between gap-1 text-xs text-on-surface-variant">
                    <span className="font-medium truncate">Total Products</span>
                    <span className="material-symbols-outlined text-lg text-on-surface-variant shrink-0">
                      inventory_2
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-price-display text-lg sm:text-2xl font-bold text-on-surface font-mono tabular-nums tracking-tight truncate">
                      {currentTotalProducts} SKUs
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                        <span className="material-symbols-outlined text-sm">
                          warning
                        </span>
                        {lowStockCount} low
                      </span>
                      <span className="text-outline">·</span>
                      <span className="text-error font-medium">
                        {outOfStockCount} out
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Sales Analytics & Category Breakdown */}
              <section
                aria-label="Sales analytics"
                className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch"
              >
                <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-on-surface">
                        Sales Analytics
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant tabular-nums">
                        <span>{activePoint.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-on-surface font-mono">
                          {formatPrice(activePoint.revenueBDT)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activePoint.orders} orders</span>
                        <span aria-hidden="true">·</span>
                        <span>{activePoint.units} units</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setChartMetric("revenue")}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          chartMetric === "revenue"
                            ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        Revenue
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMetric("orders")}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          chartMetric === "orders"
                            ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        Order Volume
                      </button>
                    </div>
                  </div>

                  <div className="w-full pt-2">
                    <div className="flex items-stretch gap-2 sm:gap-3">
                      <div className="flex flex-col justify-between text-[11px] font-mono tabular-nums text-outline py-1 pb-6 text-right w-12 sm:w-14 shrink-0 h-56">
                        <span>
                          {chartMetric === "revenue"
                            ? formatCompactCurrency(maxChartValue)
                            : maxChartValue}
                        </span>
                        <span>
                          {chartMetric === "revenue"
                            ? formatCompactCurrency(
                                Math.round(maxChartValue * 0.5),
                              )
                            : Math.round(maxChartValue * 0.5)}
                        </span>
                        <span>0</span>
                      </div>

                      <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar">
                        <div
                          className={
                            chartSeries.length > 8
                              ? "min-w-[440px] sm:min-w-0"
                              : "w-full"
                          }
                        >
                          <div className="h-52 relative flex items-end justify-between gap-2 sm:gap-3 border-b border-l border-outline-variant/50 px-2 sm:px-4 pt-4">
                            <div className="absolute inset-x-0 top-4 border-t border-dashed border-outline-variant/40 pointer-events-none" />
                            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-outline-variant/40 pointer-events-none" />

                            {chartSeries.map((point, index) => {
                              const rawVal =
                                chartMetric === "revenue"
                                  ? point.revenueBDT
                                  : point.orders;
                              const heightPct = Math.max(
                                8,
                                Math.round((rawVal / maxChartValue) * 100),
                              );
                              const isHovered = hoveredBarIndex === index;

                              return (
                                <button
                                  key={point.label}
                                  type="button"
                                  onClick={() =>
                                    setHoveredBarIndex((prev) =>
                                      prev === index ? null : index,
                                    )
                                  }
                                  onMouseEnter={() => setHoveredBarIndex(index)}
                                  onMouseLeave={() => setHoveredBarIndex(null)}
                                  onFocus={() => setHoveredBarIndex(index)}
                                  onBlur={() => setHoveredBarIndex(null)}
                                  aria-label={`${point.label}: ${formatPrice(point.revenueBDT)}, ${point.orders} orders`}
                                  className="flex-1 h-full flex flex-col items-center justify-end group focus:outline-none cursor-pointer relative z-10"
                                >
                                  <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full max-w-[38px] rounded-t-md transition-all duration-200 ${
                                      isHovered
                                        ? "bg-primary"
                                        : "bg-primary/75 group-hover:bg-primary"
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-4 mt-2">
                            {chartSeries.map((point, index) => (
                              <span
                                key={point.label}
                                className={`flex-1 text-center text-[11px] font-mono tabular-nums truncate ${
                                  hoveredBarIndex === index
                                    ? "text-on-surface font-semibold"
                                    : "text-on-surface-variant"
                                }`}
                              >
                                {point.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-on-surface">
                      Revenue by Category
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Share across active catalog lines
                    </p>
                  </div>

                  <div className="flex flex-col gap-4 my-auto">
                    {categorySplit.map((cat) => (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-on-surface truncate">
                            {cat.name}
                          </span>
                          <span className="font-mono tabular-nums text-on-surface-variant shrink-0">
                            {cat.share}% ·{" "}
                            {formatCompactCurrency(cat.revenueBDT)}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                          <div
                            style={{ width: `${cat.share}%` }}
                            className="h-full rounded-full bg-primary"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-outline-variant/40 flex items-center justify-between text-xs text-on-surface-variant">
                    <span>Order Fulfillment Rate</span>
                    <span className="font-mono tabular-nums font-semibold text-secondary">
                      99.4%
                    </span>
                  </div>
                </div>
              </section>

              {/* Recent Orders Table */}
              <section
                aria-label="Recent orders"
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden"
              >
                <div className="p-4 sm:p-5 border-b border-outline-variant/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-on-surface">
                      Recent Orders
                    </h2>
                    <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                      Showing {filteredOrders.length} of {orders.length} recent
                      store orders
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        search
                      </span>
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search order ID, buyer, SKU..."
                        className="h-9 pl-9 pr-3 w-full sm:w-56 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    <div
                      role="group"
                      aria-label="Filter recent orders by status"
                      className="grid grid-cols-3 sm:flex sm:items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl w-full sm:w-auto"
                    >
                      {[
                        "All",
                        "Pending",
                        "Processing",
                        "Shipped",
                        "Delivered",
                        "Disputed",
                      ].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setOrderStatusFilter(status)}
                          className={`min-h-[36px] sm:min-h-0 px-2 sm:px-2.5 py-1.5 sm:py-1 text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center justify-center cursor-pointer ${
                            orderStatusFilter === status
                              ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                              : "text-on-surface-variant hover:text-on-surface"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-12 px-6 text-center flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-3xl text-outline">
                      receipt_long
                    </span>
                    <p className="text-sm font-semibold text-on-surface">
                      No matching orders found
                    </p>
                    <p className="text-xs text-on-surface-variant max-w-sm">
                      Adjust your search term or clear the active status filter
                      to view recent orders.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSearch("");
                        setOrderStatusFilter("All");
                      }}
                      className="mt-2 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-medium cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile Recent Orders Cards */}
                    <div className="md:hidden divide-y divide-outline-variant/40 text-xs">
                      {filteredOrders.map((order) => (
                        <article key={order.id} className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              className="font-mono font-bold text-on-surface hover:text-primary hover:underline cursor-pointer"
                            >
                              {order.id}
                            </button>
                            {renderStatusLabel(order.status)}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-on-surface truncate">
                              {order.customer} ·{" "}
                              <span className="font-normal text-on-surface-variant">
                                {order.destination}
                              </span>
                            </p>
                            <p className="text-on-surface-variant truncate mt-0.5">
                              {order.product}
                            </p>
                            <p className="text-[11px] font-mono text-outline mt-0.5">
                              {order.sku} × {order.itemsCount} ·{" "}
                              {order.paymentMethod} · {order.date}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="font-mono tabular-nums font-bold text-sm text-on-surface">
                              {formatPrice(order.amountBDT)}
                            </span>
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Update status for ${order.id}`}
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatusChange(
                                    order.id,
                                    e.target.value,
                                  )
                                }
                                className="h-9 px-2.5 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Disputed">Disputed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="h-9 px-3 rounded-lg border border-outline-variant/60 hover:border-primary text-xs font-medium text-on-surface hover:text-primary cursor-pointer"
                              >
                                Inspect
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Desktop Recent Orders Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant/50 bg-surface-container-low/50 text-[11px] font-semibold text-on-surface-variant">
                            <th className="py-3 px-4 whitespace-nowrap">
                              Order ID
                            </th>
                            <th className="py-3 px-4 whitespace-nowrap">
                              Customer
                            </th>
                            <th className="py-3 px-4 whitespace-nowrap">
                              Product & SKU
                            </th>
                            <th className="py-3 px-4 text-right whitespace-nowrap">
                              Qty
                            </th>
                            <th className="py-3 px-4 text-right whitespace-nowrap">
                              Amount
                            </th>
                            <th className="py-3 px-4 whitespace-nowrap">
                              Date
                            </th>
                            <th className="py-3 px-4 whitespace-nowrap">
                              Status
                            </th>
                            <th className="py-3 px-4 text-right whitespace-nowrap">
                              Update
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/40 text-xs">
                          {filteredOrders.map((order) => (
                            <tr
                              key={order.id}
                              className="h-11 hover:bg-surface-container-low/60 transition-colors"
                            >
                              <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-on-surface whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(order)}
                                  className="hover:text-primary hover:underline cursor-pointer"
                                >
                                  {order.id}
                                </button>
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                <div className="font-medium text-on-surface">
                                  {order.customer}
                                </div>
                                <div className="text-[11px] text-on-surface-variant">
                                  {order.destination}
                                </div>
                              </td>
                              <td className="py-2.5 px-4 max-w-[240px]">
                                <div className="text-on-surface truncate">
                                  {order.product}
                                </div>
                                <div className="text-[11px] font-mono text-outline">
                                  {order.sku} · {order.paymentMethod}
                                </div>
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono tabular-nums text-on-surface">
                                {order.itemsCount}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-on-surface whitespace-nowrap">
                                {formatPrice(order.amountBDT)}
                              </td>
                              <td className="py-2.5 px-4 font-mono tabular-nums text-on-surface-variant whitespace-nowrap">
                                {order.date}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                {renderStatusLabel(order.status)}
                              </td>
                              <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                <select
                                  aria-label={`Update status for ${order.id}`}
                                  value={order.status}
                                  onChange={(e) =>
                                    handleOrderStatusChange(
                                      order.id,
                                      e.target.value,
                                    )
                                  }
                                  className="h-8 px-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Disputed">Disputed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            </>
          )}

          {/* 2. MY PRODUCTS */}
          {activeNav === "products" && (
            <MerchantProductsView
              products={products}
              onOpenAddModal={handleOpenAddProductModal}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onAdjustStock={handleAdjustStock}
              onToggleListingStatus={handleToggleListingStatus}
              formatPrice={formatPrice}
              renderStatusLabel={renderStatusLabel}
              productErrors={productErrors}
              productSubmitError={productSubmitError}
              onClearProductError={clearProductFieldError}
              onResetProductErrors={resetProductErrors}
            />
          )}

          {/* 3. ORDERS */}
          {activeNav === "orders" && (
            <MerchantOrdersView
              orders={orders}
              onUpdateStatus={handleOrderStatusChange}
              onSelectOrder={setSelectedOrder}
              onExportCsv={handleExportCsv}
              formatPrice={formatPrice}
              renderStatusLabel={renderStatusLabel}
            />
          )}

          {/* 4. SALES & ANALYTICS */}
          {activeNav === "analytics" && (
            <MerchantAnalyticsView
              analyticsByPeriod={analyticsByPeriod}
              bestSellingProducts={bestSellingProducts}
              revenueReports={revenueReports}
              categorySplit={categorySplit}
              formatPrice={formatPrice}
              formatCompactCurrency={formatCompactCurrency}
            />
          )}

          {/* 5. EARNINGS & PAYMENTS */}
          {activeNav === "earnings" && (
            <MerchantEarningsView
              earnings={earnings}
              onRequestWithdrawal={handleRequestWithdrawal}
              formatPrice={formatPrice}
              renderStatusLabel={renderStatusLabel}
            />
          )}

          {/* 6. STORE PROFILE */}
          {activeNav === "profile" && (
            <MerchantStoreProfileView
              profile={storeProfile}
              sampleProfile={MERCHANT_DASHBOARD_DATA.storeProfile}
              mode="update"
              application={merchantApplication}
              onSaveProfile={handleSaveStoreProfile}
              onOpenPublicStore={() => setIsPublicStoreOpen(true)}
            />
          )}

          {/* 7. REVIEWS & RATINGS */}
          {activeNav === "reviews" && (
            <MerchantReviewsView
              reviews={reviews}
              onSaveReply={handleSaveReviewReply}
              storeName={storeProfile.name}
            />
          )}

          {/* 8. SETTINGS */}
          {activeNav === "settings" && (
            <MerchantSettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onNotify={(msg) => setBannerMessage(msg)}
              requestedTab={requestedNav?.settingsTab}
              requestedTabNonce={requestedNav?.nonce}
            />
          )}
        </main>
      </div>

      {/* Order Quick Inspect Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 sm:p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant/40">
              <div>
                <p className="text-xs text-on-surface-variant font-mono">
                  {selectedOrder.id} · {selectedOrder.date}
                </p>
                <h3 className="text-lg font-bold text-on-surface mt-0.5">
                  {selectedOrder.customer}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container-low text-on-surface-variant flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant">Product</span>
                <span className="font-medium text-on-surface text-right">
                  {selectedOrder.product}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant">SKU & Quantity</span>
                <span className="font-mono tabular-nums text-on-surface">
                  {selectedOrder.sku} × {selectedOrder.itemsCount}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant">Destination</span>
                <span className="text-on-surface">
                  {selectedOrder.destination}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant">Payment Method</span>
                <span className="text-on-surface">
                  {selectedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface-variant">Order Status</span>
                {renderStatusLabel(selectedOrder.status)}
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-outline-variant/40">
                <span className="font-semibold text-on-surface">
                  Order Total
                </span>
                <span className="font-mono tabular-nums font-bold text-primary text-sm">
                  {formatPrice(selectedOrder.amountBDT)}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
              {selectedOrder.status === "Pending" && (
                <button
                  type="button"
                  onClick={() => {
                    handleOrderStatusChange(selectedOrder.id, "Processing");
                  }}
                  className="px-4 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-semibold cursor-pointer"
                >
                  Accept & Process
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                  onNavigate("order-tracking");
                }}
                className="px-4 py-2 rounded-xl border border-outline-variant/70 text-xs font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                Open Live Tracker
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddProductOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={handleCloseAddProductModal}
        >
          <form
            noValidate
            onSubmit={handleAddProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 sm:p-6 shadow-xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
              <div>
                <h3 className="text-base font-bold text-on-surface">
                  Add New Product
                </h3>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Publish a new SKU to your verified storefront catalog
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseAddProductModal}
                className="w-8 h-8 rounded-lg hover:bg-surface-container-low text-on-surface-variant flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block font-medium text-on-surface mb-1">
                Product Title <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={newProduct.name}
                aria-invalid={Boolean(productErrors.name)}
                onChange={(e) => updateNewProductField("name", e.target.value)}
                placeholder="e.g. Studio Monitor Arm Pro"
                className={`w-full h-10 px-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 transition-colors border ${
                  productErrors.name
                    ? "bg-error/[0.04] border-error focus:ring-error"
                    : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                }`}
              />
              {productErrors.name && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                >
                  <span className="material-symbols-outlined text-[14px] shrink-0">
                    error
                  </span>
                  <span>{productErrors.name}</span>
                </p>
              )}
            </div>

            {/* Product Image Link or Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block font-medium text-on-surface">
                  Product Image (Link or Upload)
                </label>
                {newProduct.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      updateNewProductField("imageUrl", "");
                      setNewProductImageError(false);
                    }}
                    className="text-[11px] font-medium text-error hover:underline cursor-pointer"
                  >
                    Remove Image
                  </button>
                )}
              </div>

              <div className="flex items-start gap-3">
                <div
                  className={`w-20 h-20 rounded-xl border bg-surface-container-low overflow-hidden shrink-0 flex items-center justify-center ${
                    productErrors.imageUrl || newProductImageError
                      ? "border-error/70"
                      : "border-outline-variant/60"
                  }`}
                >
                  {newProduct.imageUrl && !newProductImageError ? (
                    <img
                      src={newProduct.imageUrl}
                      alt={newProduct.name || "New product preview"}
                      referrerPolicy="no-referrer"
                      onError={() => setNewProductImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span
                      className={`material-symbols-outlined text-2xl ${
                        newProductImageError ? "text-error" : "text-outline"
                      }`}
                    >
                      {newProductImageError
                        ? "broken_image"
                        : "add_photo_alternate"}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    type="text"
                    inputMode="url"
                    value={newProduct.imageUrl}
                    aria-invalid={Boolean(productErrors.imageUrl)}
                    onChange={(e) => {
                      updateNewProductField("imageUrl", e.target.value);
                      setNewProductImageError(false);
                    }}
                    placeholder="https://example.com/product.jpg"
                    className={`w-full h-10 px-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 transition-colors border ${
                      productErrors.imageUrl
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3 py-1.5 rounded-xl border border-outline-variant/70 hover:border-primary bg-surface-container-low text-on-surface hover:text-primary font-medium cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <span className="material-symbols-outlined text-sm">
                        upload
                      </span>
                      <span>Upload Picture</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewProductImageUpload}
                        className="sr-only"
                      />
                    </label>
                    <span
                      className={`text-[11px] truncate ${
                        newProductImageError
                          ? "text-error font-medium"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {newProductImageError
                        ? "Image preview failed to load"
                        : "Paste image link or pick from device"}
                    </span>
                  </div>
                </div>
              </div>

              {productErrors.imageUrl && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                >
                  <span className="material-symbols-outlined text-[14px] shrink-0">
                    error
                  </span>
                  <span>{productErrors.imageUrl}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-on-surface mb-1">
                  SKU Code <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={newProduct.sku}
                  aria-invalid={Boolean(productErrors.sku)}
                  onChange={(e) => updateNewProductField("sku", e.target.value)}
                  placeholder="SH-ARM-01"
                  className={`w-full h-10 px-3 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 transition-colors border ${
                    productErrors.sku
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {productErrors.sku && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-start gap-1 text-[11px] font-medium text-error leading-snug"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0 mt-px">
                      error
                    </span>
                    <span>{productErrors.sku}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block font-medium text-on-surface mb-1">
                  Category
                </label>
                <select
                  value={newProduct.category}
                  onChange={(e) =>
                    updateNewProductField("category", e.target.value)
                  }
                  className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option>Shoes & Footwear</option>
                  <option>Smart Wearables</option>
                  <option>Home & Living</option>
                  <option>Bags & Luggage</option>
                  <option>Beauty & Personal Care</option>
                  <option>Women's Fashion</option>
                  <option>Men's Fashion</option>
                  <option>Computing & Laptops</option>
                  <option>Electronics</option>
                  <option>Audio Tech</option>
                  <option>Toys & Games</option>
                  <option>Accessories</option>
                  <option>Automotive Accessories</option>
                  <option>Books & Stationery</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
              <div>
                <label className="block font-medium text-on-surface mb-1">
                  Price (BDT) <span className="text-error">*</span>
                </label>
                <input
                  type="number"
                  value={newProduct.priceBDT}
                  aria-invalid={Boolean(productErrors.priceBDT)}
                  onChange={(e) =>
                    updateNewProductField("priceBDT", e.target.value)
                  }
                  placeholder="3200"
                  className={`w-full h-10 px-3 rounded-xl text-on-surface font-mono tabular-nums focus:outline-none focus:ring-1 transition-colors border ${
                    productErrors.priceBDT
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {productErrors.priceBDT && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-start gap-1 text-[11px] font-medium text-error leading-snug"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0 mt-px">
                      error
                    </span>
                    <span>{productErrors.priceBDT}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block font-medium text-on-surface mb-1">
                  Initial Stock <span className="text-error">*</span>
                </label>
                <input
                  type="number"
                  value={newProduct.stock}
                  aria-invalid={Boolean(productErrors.stock)}
                  onChange={(e) =>
                    updateNewProductField("stock", e.target.value)
                  }
                  placeholder="25"
                  className={`w-full h-10 px-3 rounded-xl text-on-surface font-mono tabular-nums focus:outline-none focus:ring-1 transition-colors border ${
                    productErrors.stock
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {productErrors.stock && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-start gap-1 text-[11px] font-medium text-error leading-snug"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0 mt-px">
                      error
                    </span>
                    <span>{productErrors.stock}</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block font-medium text-on-surface mb-1">
                  Status
                </label>
                <select
                  value={newProduct.listingStatus}
                  onChange={(e) =>
                    updateNewProductField("listingStatus", e.target.value)
                  }
                  className="w-full h-10 px-2 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-medium text-on-surface">
                  Description <span className="text-error">*</span>
                </label>
                <span className="text-[11px] font-mono tabular-nums text-outline">
                  {newProduct.description.trim().length}/2000
                </span>
              </div>
              <textarea
                rows={3}
                value={newProduct.description}
                aria-invalid={Boolean(productErrors.description)}
                onChange={(e) =>
                  updateNewProductField("description", e.target.value)
                }
                placeholder="Key specifications and warranty highlights..."
                className={`w-full p-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 transition-colors border ${
                  productErrors.description
                    ? "bg-error/[0.04] border-error focus:ring-error"
                    : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                }`}
              />
              {productErrors.description && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                >
                  <span className="material-symbols-outlined text-[14px] shrink-0">
                    error
                  </span>
                  <span>{productErrors.description}</span>
                </p>
              )}
            </div>

            {productSubmitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border border-error/35 bg-error/[0.08] text-error"
              >
                <span className="material-symbols-outlined text-base shrink-0 mt-0.5">
                  error
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-xs">
                    Unable to save product
                  </p>
                  <p className="text-[11px] mt-0.5 leading-snug">
                    {productSubmitError}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-outline-variant/40 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCloseAddProductModal}
                className="px-4 py-2 rounded-xl border border-outline-variant/70 font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAddingProduct}
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container
    text-on-primary font-semibold cursor-pointer inline-flex items-center
    gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAddingProduct ? (
                  <>
                    <span className="material-symbols-outlined text-sm animate-spin">
                      progress_activity
                    </span>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">
                      check
                    </span>
                    <span>Save Product</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Public Store Page Preview Modal */}
      {isPublicStoreOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setIsPublicStoreOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${storeProfile.name} public store preview`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto overflow-x-hidden bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-2xl text-xs"
          >
            {/* Store Cover Banner */}
            <div className="relative h-36 sm:h-48 bg-surface-container-low overflow-hidden rounded-t-2xl">
              {storeProfile.bannerUrl ? (
                <img
                  src={storeProfile.bannerUrl}
                  alt={`${storeProfile.name} banner`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex items-center justify-center text-white/80 font-semibold text-base">
                  {storeProfile.name}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/25 pointer-events-none" />
              <button
                type="button"
                onClick={() => setIsPublicStoreOpen(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close public store preview"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Store Profile Header & Published Catalog */}
            <div className="px-4 sm:px-6 pt-3 sm:pt-4 pb-5 sm:pb-6 space-y-5">
              {/* Avatar overlapping banner cleanly on left; action button cleanly below banner on right */}
              <div className="flex items-start justify-between gap-3">
                <div className="w-16 h-16 sm:w-20 sm:h-20 -mt-11 sm:-mt-14 relative z-10 rounded-2xl border-4 border-surface-container-lowest bg-surface-container-lowest overflow-hidden shrink-0 shadow-md flex items-center justify-center">
                  {storeProfile.logoUrl ? (
                    <img
                      src={storeProfile.logoUrl}
                      alt={`${storeProfile.name} logo`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-bold text-base sm:text-lg text-primary">
                      {storeProfile.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPublicStoreOpen(false);
                    setActiveNav("profile");
                  }}
                  className="min-h-[38px] px-3.5 py-2 rounded-xl border border-outline-variant/70 hover:border-primary bg-surface-container-lowest text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-sm">
                    edit
                  </span>
                  <span>Edit Store Profile</span>
                </button>
              </div>

              {/* Store Identity & Metadata cleanly on card surface */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h3 className="font-headline-lg text-lg sm:text-xl font-bold text-on-surface tracking-tight">
                    {storeProfile.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <span className="material-symbols-outlined text-[15px]">
                      verified
                    </span>
                    <span>Verified Store</span>
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  <span>{storeProfile.handle}</span>
                  <span aria-hidden="true" className="mx-1.5 text-outline">
                    ·
                  </span>
                  <span>{storeProfile.city}</span>
                  <span aria-hidden="true" className="mx-1.5 text-outline">
                    ·
                  </span>
                  <span>{storeProfile.supportHours}</span>
                </p>
              </div>

              {(storeProfile.tagline || storeProfile.description) && (
                <div className="space-y-1.5">
                  {storeProfile.tagline && (
                    <p className="text-xs sm:text-[13px] font-semibold text-on-surface">
                      {storeProfile.tagline}
                    </p>
                  )}
                  {storeProfile.description && (
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {storeProfile.description}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-outline-variant/40 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-on-surface tabular-nums">
                    Published Storefront Products (
                    {publishedStoreProducts.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPublicStoreOpen(false);
                      setActiveNav("products");
                    }}
                    className="py-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Manage Products
                  </button>
                </div>

                {publishedStoreProducts.length === 0 ? (
                  <div className="py-8 px-4 rounded-xl border border-outline-variant/50 bg-surface-container-low/50 text-center space-y-2">
                    <p className="font-semibold text-on-surface">
                      No published products on your public store page yet
                    </p>
                    <p className="text-on-surface-variant">
                      Add products and set their listing status to Active in
                      Product Management.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {publishedStoreProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="p-3 rounded-xl border border-outline-variant/60 bg-surface-container-low/40 flex items-center gap-3 min-w-0"
                      >
                        <div className="w-12 h-12 rounded-lg border border-outline-variant/50 bg-surface-container-low overflow-hidden shrink-0 flex items-center justify-center">
                          {prod.imageUrl ? (
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="material-symbols-outlined text-lg text-outline">
                              inventory_2
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-on-surface truncate">
                            {prod.name}
                          </p>
                          <p className="text-[11px] text-on-surface-variant truncate">
                            {prod.category} ·{" "}
                            {prod.stock > 0
                              ? `${prod.stock} in stock`
                              : "Out of stock"}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-on-surface shrink-0">
                          {formatPrice(prod.priceBDT)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MerchantDashboardScreen;
