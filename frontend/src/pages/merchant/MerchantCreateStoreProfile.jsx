import { useState, useEffect, useMemo, useRef } from "react";
import { MERCHANT_DASHBOARD_DATA } from "../../merchant/Tample Data/tampleData";
import sampleStoreLogoImg from "../../assets/images/sampleLogo.png";
import sampleStoreBannerImg from "../../assets/images/sampleBanner.jpeg";
import { formatBdPhoneDisplay } from "../auth/RegistrationShared";
import { useLoaderData, useNavigate } from "react-router";
import axios from "axios";

const DRAFT_STORAGE_KEY = "nexusmarket_store_wizard_draft_v1";

const EMPTY_WIZARD_FORM = {
  name: "",
  handle: "",
  tagline: "",
  description: "",
  logoUrl: "",
  bannerUrl: "",
  email: "",
  phone: "",
  supportHours: "",
  address: "",
  city: "",
  postalCode: "",
};

const WIZARD_STEPS = [
  {
    id: 1,
    icon: "storefront",
    mobileLabel: "Store Info",
    shortLabel: "Store Information",
    title: "Step 1: Store Information",
    subtitle: "Tell customers about your business.",
  },
  {
    id: 2,
    icon: "palette",
    mobileLabel: "Branding",
    shortLabel: "Store Branding",
    title: "Step 2: Store Branding",
    subtitle: "Upload your store logo and cover banner.",
  },
  {
    id: 3,
    icon: "location_on",
    mobileLabel: "Contact",
    shortLabel: "Contact & Location",
    title: "Step 3: Contact & Location",
    subtitle: "Add customer support details and courier pickup address.",
  },
];

const OPERATING_HOURS_PRESETS = [
  "Sat – Thu, 9:00 AM – 8:00 PM",
  "Daily, 10:00 AM – 10:00 PM",
  "24/7 Online Support",
];

const BD_CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Gazipur",
  "Narayanganj",
  "Cumilla",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Cox's Bazar",
  "Bogura",
  "Jessore",
  "Noakhali",
];

const WHATS_NEXT_ITEMS = [
  {
    step: "1",
    icon: "inventory_2",
    title: "Add your first product.",
    detail: "Upload product photos, set pricing, and publish to shoppers.",
  },
  {
    step: "2",
    icon: "tune",
    title: "Configure inventory.",
    detail: "Manage SKUs, stock thresholds, and variant availability.",
  },
  {
    step: "3",
    icon: "storefront",
    title: "Review your store profile.",
    detail: "Verify branding, business hours, and storefront details anytime.",
  },
  {
    step: "4",
    icon: "local_shipping",
    title: "Start managing orders.",
    detail: "Track purchases, print dispatch labels, and confirm deliveries.",
  },
];

const deriveHandleFromName = (name) => {
  const slug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
  return slug ? `@${slug}` : "";
};

const normalizeHandleValue = (rawHandle) => {
  const trimmed = String(rawHandle || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("@")
    ? trimmed.toLowerCase()
    : `@${trimmed.toLowerCase()}`;
};

const loadDraftFromStorage = () => {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return {
      step: parsed.step === 2 || parsed.step === 3 ? parsed.step : 1,
      form: { ...EMPTY_WIZARD_FORM, ...(parsed.form || {}) },
      handleManuallyEdited: Boolean(parsed.handleManuallyEdited),
    };
  } catch {
    return null;
  }
};

export const MerchantCreateStoreProfile = () => {
  // Load merchant profile data
  const merchantApplication = useLoaderData();

  const initialDraft = loadDraftFromStorage();

  const [currentStep, setCurrentStep] = useState(() => initialDraft?.step || 1);
  const [form, setForm] = useState(
    () => initialDraft?.form || { ...EMPTY_WIZARD_FORM },
  );
  const [isHandleManuallyEdited, setIsHandleManuallyEdited] = useState(() =>
    Boolean(initialDraft?.handleManuallyEdited),
  );
  const [errors, setErrors] = useState({});
  const [stepAlert, setStepAlert] = useState("");
  const [logoLoadError, setLogoLoadError] = useState(false);
  const [bannerLoadError, setBannerLoadError] = useState(false);
  const [dragTarget, setDragTarget] = useState("");
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdStore, setCreatedStore] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);
  const [previousContact, setPreviousContact] = useState(null);
  const [previousBranding, setPreviousBranding] = useState(null);

  // City dropdown menu state
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const cityDropdownRef = useRef(null);

  const applicationId = "NM-00" + merchantApplication.id;
  const ownerName = merchantApplication.ownerName;
  const sellerType = merchantApplication.sellerType;
  const appEmail = merchantApplication?.email?.trim() || "";
  const appPhone = merchantApplication?.phone?.trim() || "";
  const hasAppContact = Boolean(appEmail || appPhone);

  const navigate = useNavigate();

  useEffect(() => {
    if (createdStore) return;
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          step: currentStep,
          form,
          handleManuallyEdited: isHandleManuallyEdited,
        }),
      );
    } catch {
      // ignore storage quota limits
    }
  }, [currentStep, form, isHandleManuallyEdited, createdStore]);

  // Close City dropdown on outside click or Escape
  useEffect(() => {
    if (!isCityDropdownOpen) return;
    const handleOutside = (event) => {
      if (
        cityDropdownRef.current &&
        !cityDropdownRef.current.contains(event.target)
      ) {
        setIsCityDropdownOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsCityDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isCityDropdownOpen]);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (stepAlert) {
      setStepAlert("");
    }
  };

  const updateField = (field, value) => {
    if (field === "name" && !isHandleManuallyEdited) {
      const autoHandle = deriveHandleFromName(value);
      setForm((prev) => ({
        ...prev,
        name: value,
        handle: autoHandle,
      }));
      clearFieldError("name");
      clearFieldError("handle");
      return;
    }

    if (field === "handle") {
      setIsHandleManuallyEdited(Boolean(value.trim()));
    }

    setForm((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const handleHandleBlur = () => {
    const trimmed = form.handle.trim();
    if (trimmed && !trimmed.startsWith("@")) {
      setForm((prev) => ({ ...prev, handle: `@${trimmed}` }));
    }
  };

  const processImageFile = (file, field) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Please select a valid image file (JPG, PNG, or WebP).",
      }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Image file must be smaller than 10 MB.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, [field]: reader.result }));
        if (field === "logoUrl") setLogoLoadError(false);
        if (field === "bannerUrl") setBannerLoadError(false);
        clearFieldError(field);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageInput = (e, field) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file, field);
    }
    e.target.value = "";
  };

  const handleDropImage = (e, field) => {
    e.preventDefault();
    setDragTarget("");
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      processImageFile(file, field);
    }
  };

  const handleClearImage = (field) => {
    setForm((prev) => ({ ...prev, [field]: "" }));
    if (field === "logoUrl") setLogoLoadError(false);
    if (field === "bannerUrl") setBannerLoadError(false);
    clearFieldError(field);
  };

  const isSampleArtworkApplied =
    form.logoUrl === sampleStoreLogoImg &&
    form.bannerUrl === sampleStoreBannerImg;

  const handleToggleSampleArtwork = () => {
    if (isSampleArtworkApplied) {
      const restoreLogo =
        previousBranding && previousBranding.logoUrl !== sampleStoreLogoImg
          ? previousBranding.logoUrl
          : "";
      const restoreBanner =
        previousBranding && previousBranding.bannerUrl !== sampleStoreBannerImg
          ? previousBranding.bannerUrl
          : "";

      setForm((prev) => ({
        ...prev,
        logoUrl: restoreLogo,
        bannerUrl: restoreBanner,
      }));
      setPreviousBranding(null);
      setLogoLoadError(false);
      setBannerLoadError(false);
      clearFieldError("logoUrl");
      clearFieldError("bannerUrl");
      return;
    }

    setPreviousBranding({ logoUrl: form.logoUrl, bannerUrl: form.bannerUrl });
    setForm((prev) => ({
      ...prev,
      logoUrl: sampleStoreLogoImg,
      bannerUrl: sampleStoreBannerImg,
    }));
    setLogoLoadError(false);
    setBannerLoadError(false);
    clearFieldError("logoUrl");
    clearFieldError("bannerUrl");
  };

  const handleAutofillSampleStore = () => {
    const sample = MERCHANT_DASHBOARD_DATA.storeProfile;
    setForm({
      name: sample.name || "Gadget BD",
      handle: sample.handle || "@gadget_bd",
      tagline: sample.tagline || "Quality products, trusted service.",
      description: (sample.description || "").slice(0, 500),
      logoUrl: sampleStoreLogoImg,
      bannerUrl: sampleStoreBannerImg,
      email: sample.email || "support@gadgetbd.nexus.market",
      phone: sample.phone || "+880 1711-904820",
      supportHours: sample.supportHours || "Sat – Thu, 9:00 AM – 8:00 PM",
      address: sample.address || "Level 4, Suite 402, Multiplan Center",
      city: sample.city || "Chattogram",
      postalCode: sample.postalCode || "4100",
    });
    setIsHandleManuallyEdited(true);
    setLogoLoadError(false);
    setBannerLoadError(false);
    setPreviousBranding(null);
    setPreviousContact(null);
    setErrors({});
    setStepAlert("");
  };

  const handleResetWizard = () => {
    setForm({ ...EMPTY_WIZARD_FORM });
    setCurrentStep(1);
    setIsHandleManuallyEdited(false);
    setLogoLoadError(false);
    setBannerLoadError(false);
    setPreviousBranding(null);
    setPreviousContact(null);
    setErrors({});
    setStepAlert("");
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const emailMatchesApp =
    !appEmail || form.email.trim().toLowerCase() === appEmail.toLowerCase();
  const phoneMatchesApp =
    !appPhone ||
    form.phone.replace(/[\s-]/g, "").trim() ===
      appPhone.replace(/[\s-]/g, "").trim();
  const isAccountContactApplied =
    hasAppContact && emailMatchesApp && phoneMatchesApp;

  const handleToggleAccountContact = () => {
    if (!hasAppContact) return;

    if (isAccountContactApplied) {
      const restoreEmail =
        previousContact &&
        previousContact.email.trim().toLowerCase() !== appEmail.toLowerCase()
          ? previousContact.email
          : "";
      const restorePhone =
        previousContact &&
        previousContact.phone.replace(/[\s-]/g, "").trim() !==
          appPhone.replace(/[\s-]/g, "").trim()
          ? previousContact.phone
          : "";

      setForm((prev) => ({
        ...prev,
        email: appEmail ? restoreEmail : prev.email,
        phone: appPhone ? restorePhone : prev.phone,
      }));
      setPreviousContact(null);
      clearFieldError("email");
      clearFieldError("phone");
      return;
    }

    setPreviousContact({ email: form.email, phone: form.phone });
    setForm((prev) => ({
      ...prev,
      email: appEmail || prev.email,
      phone: appPhone || prev.phone,
    }));
    if (appEmail) clearFieldError("email");
    if (appPhone) clearFieldError("phone");
  };

  const handleSaveLater = () => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          step: currentStep,
          form,
          handleManuallyEdited: isHandleManuallyEdited,
        }),
      );
    } catch {
      // ignore storage errors
    }
    setDraftSavedNotice(true);
    setTimeout(() => setDraftSavedNotice(false), 2800);
  };

  // Step 1 Validation — Store Information
  const validateStep1 = () => {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const normalizedHandle = normalizeHandleValue(form.handle);
    const trimmedTagline = form.tagline.trim();
    const trimmedDescription = form.description.trim();

    // Store name
    const storeNameRegex = /^[A-Za-z0-9 _-]+$/;
    if (!trimmedName) {
      nextErrors.name = "Store Name is required.";
    } else if (!storeNameRegex.test(trimmedName)) {
      nextErrors.name =
        "Store Name can only contain letters, numbers, spaces, hyphens (-) and underscores (_).";
    } else if (trimmedName.length < 4) {
      nextErrors.name = "Store Name must be at least 4 characters.";
    } else if (trimmedName.length > 60) {
      nextErrors.name = "Store Name cannot exceed 60 characters.";
    }

    // Handle name
    if (!normalizedHandle) {
      nextErrors.handle = "Store Handle is required.";
    } else if (normalizedHandle === "@gadget_bd") {
      nextErrors.handle =
        "This is a sample handle. Please choose your own Store Handle.";
    } else if (!/^@[a-zA-Z0-9-_]{3,30}$/.test(normalizedHandle)) {
      nextErrors.handle =
        "Handle must start with @ and contain 3–30 letters, numbers, hyphens, or underscores.";
    }

    // Tagline
    if (!trimmedTagline) {
      nextErrors.tagline = "Store Tagline is required.";
    } else if (trimmedTagline.length < 5) {
      nextErrors.tagline = "Store Tagline must be at least 5 characters.";
    } else if (trimmedTagline.length > 200) {
      nextErrors.tagline = "Store Tagline cannot exceed 200 characters.";
    }

    // Description
    if (!trimmedDescription) {
      nextErrors.description = "Store Description is required.";
    } else if (trimmedDescription.length < 20) {
      nextErrors.description =
        "Store Description must be at least 20 characters.";
    } else if (trimmedDescription.length > 500) {
      nextErrors.description =
        "Store Description cannot exceed 500 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Step 2 Validation — Store Branding
  const validateStep2 = () => {
    const nextErrors = {};

    // Logo
    if (!form.logoUrl.trim()) {
      nextErrors.logoUrl = "Store Logo is required.";
    } else if (form.logoUrl.trim() === sampleStoreLogoImg) {
      nextErrors.logoUrl =
        "This is a sample logo. Please upload your own Store Logo.";
    } else if (logoLoadError) {
      nextErrors.logoUrl = "Could not load your uploaded Store Logo image.";
    }

    // Banner
    if (!form.bannerUrl.trim()) {
      nextErrors.bannerUrl = "Store Banner is required.";
    } else if (form.bannerUrl.trim() === sampleStoreBannerImg) {
      nextErrors.bannerUrl = "Please upload your own store banner.";
    } else if (bannerLoadError) {
      nextErrors.bannerUrl = "Could not load your uploaded Store Banner image.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Step 3 Validation — Contact & Location
  const validateStep3 = () => {
    const nextErrors = {};
    const trimmedEmail = form.email.trim().toLowerCase();
    const phoneDigits = form.phone
      .replace(/[\s-]/g, "")
      .replace(/^(\+?880|0)/, "");
    const trimmedHours = form.supportHours.trim();
    const trimmedAddress = form.address.trim();
    const trimmedCity = form.city.trim();
    const trimmedPostal = form.postalCode.trim();

    // Email
    if (!trimmedEmail) {
      nextErrors.email = "Contact Email is required.";
    } else if (trimmedEmail === "support@gadgetbd.nexus.market") {
      nextErrors.email =
        "This is a sample email. Please enter your own contact email.";
    } else if (
      trimmedEmail.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.email = "Enter a valid contact email address.";
    }

    // Phone number
    console.log(phoneDigits);
    if (!phoneDigits) {
      nextErrors.phone = "Contact phone number is required.";
    } else if (phoneDigits === "1711904820") {
      nextErrors.phone =
        "This is a sample number. Please enter your own contact number.";
    } else if (!/^1[3-9]\d{8}$/.test(phoneDigits)) {
      nextErrors.phone =
        "Enter a valid Bangladesh phone number (e.g. +880 1711-904820).";
    }

    // Support Hours
    if (!trimmedHours) {
      nextErrors.supportHours = "Support Hours are required.";
    } else if (trimmedHours.length < 4) {
      nextErrors.supportHours =
        "Enter valid support hours (e.g. Sat – Thu, 9:00 AM – 8:00 PM).";
    } else if (trimmedHours.length > 100) {
      nextErrors.supportHours = "Support Hours cannot exceed 100 characters.";
    }

    // Business Address
    if (!trimmedAddress) {
      nextErrors.address = "Business Address is required.";
    } else if (trimmedAddress.length < 5) {
      nextErrors.address = "Business Address must be at least 5 characters.";
    } else if (trimmedAddress.length > 250) {
      nextErrors.address = "Business Address cannot exceed 250 characters.";
    }

    if (!trimmedCity) {
      nextErrors.city = "City is required.";
    } else if (trimmedCity.length < 2) {
      nextErrors.city = "City must be at least 2 characters.";
    } else if (trimmedCity.length > 100) {
      nextErrors.city = "City cannot exceed 100 characters.";
    }

    if (!trimmedPostal) {
      nextErrors.postalCode = "Postal Code is required.";
    } else if (!/^\d{4}$/.test(trimmedPostal)) {
      nextErrors.postalCode = "Postal Code must contain exactly 4 digits.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!validateStep1()) {
        setStepAlert(
          "Please complete all required Store Information fields to continue.",
        );
        return;
      }
      setForm((prev) => ({
        ...prev,
        handle: normalizeHandleValue(prev.handle),
      }));
      setErrors({});
      setStepAlert("");
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (currentStep === 2) {
      if (!validateStep2()) {
        setStepAlert(
          "Please upload both your Store Logo and Store Banner before continuing.",
        );
        return;
      }
      setErrors({});
      setStepAlert("");
      setIsCityDropdownOpen(false);
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    setErrors({});
    setStepAlert("");
    setIsCityDropdownOpen(false);
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleJumpStep = (targetStep) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep) {
      setErrors({});
      setStepAlert("");
      setIsCityDropdownOpen(false);
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (currentStep === 1 && validateStep1()) {
      if (targetStep === 2) {
        setErrors({});
        setStepAlert("");
        setCurrentStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (targetStep === 3 && validateStep2()) {
        setErrors({});
        setStepAlert("");
        setIsCityDropdownOpen(false);
        setCurrentStep(3);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    if (currentStep === 2 && targetStep === 3 && validateStep2()) {
      setErrors({});
      setStepAlert("");
      setIsCityDropdownOpen(false);
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCreateStoreSubmit = async (e) => {
    e.preventDefault();
    if (currentStep !== 3) return;

    if (!validateStep3()) {
      setStepAlert(
        "Please fix the highlighted Contact & Location fields above to create your store.",
      );
      return;
    }

    setStepAlert("");
    setIsSubmitting(true);

    const normalizedHandle = normalizeHandleValue(form.handle);
    const localPhone = form.phone
      .replace(/[\s-]/g, "")
      .replace(/^(\+?880|0)/, "");

    const normalizedPayload = {
      name: form.name.trim(),
      handle: normalizedHandle,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      logoUrl: form.logoUrl.trim(),
      bannerUrl: form.bannerUrl.trim(),
      email: form.email.trim().toLowerCase(),
      phone: formatBdPhoneDisplay(localPhone),
      supportHours: form.supportHours.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
    };

    console.log("-->", normalizedPayload);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      // console.log("Before");

      const response = await axios.post(
        "http://localhost:3000/api/merchant/store/profile",
        normalizedPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      // console.log("After");

      // Remove saved draft after successful API response
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }

      // Update success screen
      // Save created store response
      const saved = response.data?.storeProfile || response.data?.store || {};
      setCreatedStore({ ...normalizedPayload, ...saved });

      // Navigate to Merchant Dashboard after 5 seconds
      setTimeout(() => {
        navigate("/merchant/dashboard");
      }, 5000);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      const data = error.response?.data;
      setStepAlert(
        data?.errors?.[0]?.message ||
          data?.message ||
          (typeof data === "string" && data) ||
          (!error.response && error.message) ||
          "Unable to create store right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyStoreUrl = (urlText) => {
    try {
      navigator.clipboard?.writeText(`https://${urlText}`);
    } catch {
      // ignore clipboard errors
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const completionChecks = useMemo(() => {
    const step1Done =
      form.name.trim().length >= 4 &&
      /^@[a-zA-Z0-9-_]{3,30}$/.test(normalizeHandleValue(form.handle)) &&
      form.tagline.trim().length >= 5 &&
      form.description.trim().length >= 20;

    const step2Done =
      Boolean(form.logoUrl.trim() && !logoLoadError) &&
      Boolean(form.bannerUrl.trim() && !bannerLoadError);

    const step3Done =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
      /^(\+8801[3-9]\d{8}|01[3-9]\d{8})$/.test(
        form.phone.replace(/[\s-]/g, "").trim(),
      ) &&
      form.supportHours.trim().length >= 4 &&
      form.address.trim().length >= 5 &&
      form.city.trim().length >= 2 &&
      /^\d{4}$/.test(form.postalCode.trim());

    return { step1Done, step2Done, step3Done };
  }, [form, logoLoadError, bannerLoadError]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return BD_CITIES;
    return BD_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [citySearch]);

  const hasAnyFormInput = Object.values(form).some(
    (val) => String(val || "").trim().length > 0,
  );

  const displayName = form.name.trim() || "Gadget BD";
  const displayHandle = normalizeHandleValue(form.handle) || "@gadget_bd";
  const slugPreview = displayHandle.replace(/^@/, "") || "gadget_bd";
  const publicStoreUrl = `nexusmarket.com/store/${slugPreview}`;
  const isHandleValidFormat = /^@[a-zA-Z0-9-_]{3,30}$/.test(
    normalizeHandleValue(form.handle),
  );
  const displayTagline =
    form.tagline.trim() || "Quality products, trusted service.";
  const displayDescription =
    form.description.trim() ||
    "Your store description will appear here once entered in Step 1.";
  const displayCity = form.city.trim() || "Chattogram";
  const displayHours =
    form.supportHours.trim() || "Sat – Thu, 9:00 AM – 8:00 PM";
  const displayEmail = form.email.trim() || "support@gadgetbd.nexus.market";

  // 4. Success Screen after successful store creation
  if (createdStore) {
    const createdSlug = String(createdStore.handle || "").replace(/^@/, "");
    const createdUrl = `nexusmarket.com/store/${createdSlug}`;

    return (
      <div className="w-full max-w-[1120px] mx-auto px-gutter py-space-lg flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant/50">
          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            <span className="font-bold text-primary">NexusMarket</span>
            <span aria-hidden="true">·</span>
            <span>Seller Onboarding</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="material-symbols-outlined text-sm">
                check_circle
              </span>
              <span>Store Created</span>
            </span>
          </div>

          <span className="text-xs font-mono tabular-nums text-on-surface-variant">
            {applicationId}
          </span>
        </header>

        {/* Celebration Banner + Realistic Live Storefront Showcase Card */}
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden">
          <div className="p-6 sm:p-9 text-center flex flex-col items-center gap-3.5 border-b border-outline-variant/40">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl sm:text-4xl">
                verified
              </span>
            </div>

            <div className="space-y-1.5 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Store Created
              </p>
              <h1 className="font-headline-lg text-2xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
                Your Store Is Ready!
              </h1>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Congratulations! Your NexusMarket storefront has been created
                successfully.
              </p>
            </div>
          </div>

          {/* Showcase Storefront Card */}
          <div className="p-4 sm:p-8 bg-surface-container-low/45">
            <div className="max-w-3xl mx-auto bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden shadow-sm">
              {/* Storefront URL Bar */}
              <div className="px-4 py-2.5 bg-surface-container-low/70 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-sm text-emerald-600 dark:text-emerald-400 shrink-0">
                    lock
                  </span>
                  <span className="text-xs font-mono text-primary truncate">
                    {createdUrl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyStoreUrl(createdUrl)}
                  className="px-2.5 py-1 rounded-lg border border-outline-variant/60 bg-surface-container-lowest hover:border-primary text-[11px] font-semibold text-on-surface inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {copiedUrl ? "check" : "content_copy"}
                  </span>
                  <span>{copiedUrl ? "Copied Link" : "Copy URL"}</span>
                </button>
              </div>

              {/* Cover Banner */}
              <div className="relative h-40 sm:h-52 bg-surface-container-low overflow-hidden">
                {createdStore.bannerUrl ? (
                  <img
                    src={createdStore.bannerUrl}
                    alt={`${createdStore.name} storefront banner`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              </div>

              {/* Identity Header — Clean Alignment Without Awkward Vertical Gap */}
              <div className="px-4 sm:px-6 pb-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="flex items-end gap-3.5 sm:gap-4 min-w-0">
                    <div className="-mt-10 sm:-mt-12 relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-surface-container-lowest bg-surface-container-low overflow-hidden shrink-0 shadow-md">
                      {createdStore.logoUrl ? (
                        <img
                          src={createdStore.logoUrl}
                          alt={`${createdStore.name} logo`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-primary text-on-primary flex items-center justify-center font-bold text-xl">
                          {createdStore.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-bold text-on-surface truncate">
                          {createdStore.name}
                        </h2>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <span className="material-symbols-outlined text-sm">
                            verified
                          </span>
                          <span>Store Created</span>
                        </span>
                      </div>
                      <p className="text-xs font-mono text-on-surface-variant truncate">
                        {createdStore.handle} · {createdStore.city}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <p className="text-xs sm:text-sm font-semibold text-on-surface">
                    {createdStore.tagline}
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {createdStore.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-outline-variant/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-surface-container-low/70 space-y-0.5 min-w-0">
                    <p className="text-[11px] text-on-surface-variant">
                      Support Email
                    </p>
                    <p className="font-semibold text-on-surface truncate">
                      {createdStore.email}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low/70 space-y-0.5 min-w-0">
                    <p className="text-[11px] text-on-surface-variant">
                      Support Phone
                    </p>
                    <p className="font-semibold font-mono text-on-surface truncate">
                      {createdStore.phone}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low/70 space-y-0.5 min-w-0">
                    <p className="text-[11px] text-on-surface-variant">
                      Support Hours
                    </p>
                    <p className="font-semibold text-on-surface truncate">
                      {createdStore.supportHours}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-container-low/70 space-y-0.5 min-w-0">
                    <p className="text-[11px] text-on-surface-variant">
                      Pickup Location
                    </p>
                    <p className="font-semibold text-on-surface truncate">
                      {createdStore.city} - {createdStore.postalCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What's Next? + Primary CTA */}
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-on-surface">
                What&apos;s next?
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Your seller control panel is now unlocked. Follow these steps to
                start selling.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Dashboard Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {WHATS_NEXT_ITEMS.map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/40 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg">
                    {item.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-on-surface">
                    {item.title}
                  </p>
                  <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-outline-variant/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <p className="text-xs text-on-surface-variant">
              Everything is saved to your verified seller profile.
            </p>
            <button
              type="button"
              onClick={() => navigate("/merchant/dashboard")}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-lg">
                dashboard
              </span>
              <span>Go to Merchant Dashboard</span>
              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  const activeStepMeta = WIZARD_STEPS[currentStep - 1];
  const progressPercent = Math.round((currentStep / WIZARD_STEPS.length) * 100);

  // Polished Live Storefront Preview Card
  const renderLiveStorefrontPreview = () => (
    <aside aria-label="Live storefront preview" className="flex flex-col gap-4">
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden shadow-xs">
        {/* Realistic Browser / Storefront Bar */}
        <div className="px-4 py-2.5 bg-surface-container-low/70 border-b border-outline-variant/40 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="material-symbols-outlined text-sm text-emerald-600 dark:text-emerald-400 shrink-0">
              lock
            </span>
            <span className="text-[11px] font-mono text-on-surface-variant truncate">
              {publicStoreUrl}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-primary shrink-0">
            Live Preview
          </span>
        </div>

        {/* Cover Banner */}
        <div className="relative h-36 sm:h-40 bg-surface-container-low overflow-hidden">
          {!bannerLoadError && form.bannerUrl ? (
            <img
              src={form.bannerUrl}
              alt={`${displayName} cover preview`}
              referrerPolicy="no-referrer"
              onError={() => setBannerLoadError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center text-white/80 px-4 text-center gap-1.5">
              <span className="material-symbols-outlined text-2xl text-white/75">
                panorama
              </span>
              <span className="text-[11px] font-medium">
                Store Cover Banner
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent pointer-events-none" />
        </div>

        {/* Overlapping Logo & Aligned Store Header (No Awkward Vertical Gap) */}
        <div className="px-4 sm:px-5 pb-5 space-y-4">
          <div className="flex items-end gap-3.5 min-w-0">
            <div className="-mt-9 relative z-10 w-18 h-18 rounded-2xl border-4 border-surface-container-lowest bg-surface-container-low overflow-hidden shrink-0 shadow-md">
              {!logoLoadError && form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt={`${displayName} logo preview`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoLoadError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary text-on-primary flex items-center justify-center font-bold text-lg select-none">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="pt-2.5 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <p
                  className={`text-sm sm:text-base font-bold truncate ${
                    form.name.trim()
                      ? "text-on-surface"
                      : "text-on-surface-variant"
                  }`}
                >
                  {displayName}
                </p>
                <span
                  title="Verified Seller"
                  className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400 shrink-0"
                >
                  verified
                </span>
              </div>
              <p className="text-[11px] font-mono text-on-surface-variant truncate">
                {displayHandle} · {displayCity}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p
              className={`text-xs font-semibold ${
                form.tagline.trim() ? "text-on-surface" : "text-outline"
              }`}
            >
              {displayTagline}
            </p>
            <p className="text-[11px] text-on-surface-variant leading-relaxed line-clamp-2">
              {displayDescription}
            </p>
          </div>

          {/* 2-Column Storefront Support Info Tiles */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px]">
            <div className="p-2.5 rounded-xl bg-surface-container-low/75 space-y-0.5 min-w-0">
              <p className="text-on-surface-variant inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">
                  schedule
                </span>
                <span>Hours</span>
              </p>
              <p className="font-semibold text-on-surface truncate">
                {displayHours}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container-low/75 space-y-0.5 min-w-0">
              <p className="text-on-surface-variant inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">
                  mail
                </span>
                <span>Support</span>
              </p>
              <p className="font-semibold text-on-surface truncate">
                {displayEmail}
              </p>
            </div>
          </div>

          {/* Storefront Shelf Preview */}
          <div className="pt-3 border-t border-outline-variant/40 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-primary border-b-2 border-primary pb-1">
                Products
              </span>
              <span className="text-on-surface-variant pb-1">About Store</span>
              <span className="text-on-surface-variant pb-1">Reviews</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="rounded-xl border border-outline-variant/40 bg-surface-container-low/50 p-2 space-y-1.5"
                >
                  <div className="aspect-square rounded-lg bg-surface-container flex items-center justify-center text-outline/50">
                    <span className="material-symbols-outlined text-lg">
                      inventory_2
                    </span>
                  </div>
                  <div className="h-2 w-4/5 rounded bg-surface-container" />
                  <div className="h-2 w-1/2 rounded bg-primary/20" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Milestone Summary Card */}
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl px-4 py-3.5 space-y-2">
        <p className="text-[11px] font-bold text-on-surface">
          Setup Milestones
        </p>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          {[
            { id: 1, label: "Info", done: completionChecks.step1Done },
            { id: 2, label: "Branding", done: completionChecks.step2Done },
            { id: 3, label: "Contact", done: completionChecks.step3Done },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleJumpStep(item.id)}
              className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                item.done
                  ? "border-emerald-500/40 bg-emerald-500/[0.06] text-emerald-600 dark:text-emerald-400 font-semibold"
                  : item.id === currentStep
                    ? "border-primary/50 bg-primary/[0.06] text-primary font-semibold"
                    : "border-outline-variant/40 text-on-surface-variant"
              }`}
            >
              <span className="truncate">{item.label}</span>
              <span className="material-symbols-outlined text-[14px] shrink-0">
                {item.done ? "check_circle" : "radio_button_unchecked"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );

  return (
    <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-5 sm:gap-6">
      {/* Top Onboarding Header & 3-Step Stepper */}
      <header className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
              <span className="font-bold text-primary">
                NexusMarket Seller Onboarding
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="material-symbols-outlined text-sm">
                  verified
                </span>
                <span>Verified Seller</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{applicationId}</span>
            </div>

            <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              Create Your Store
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              {ownerName} · {sellerType}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
            {hasAnyFormInput && (
              <button
                type="button"
                onClick={handleResetWizard}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-outline-variant/70 hover:border-error/60 text-xs font-medium text-on-surface-variant hover:text-error transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">
                  restart_alt
                </span>
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAutofillSampleStore}
              className="flex-1 sm:flex-none min-h-[42px] px-3.5 py-2 rounded-xl border border-outline-variant/70 bg-surface-container-low hover:bg-surface-container hover:border-primary/60 text-xs font-medium text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm text-primary">
                auto_fix_high
              </span>
              <span>Autofill Sample</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/merchant/dashboard")}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl border border-outline-variant/70 bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">
                arrow_back
              </span>
              <span>Back to Application</span>
            </button>
          </div>
        </div>

        {/* Store setup progress bar & 3-step selector */}
        <div className="pt-4 border-t border-outline-variant/40 space-y-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-on-surface">
              Store setup progress
            </span>
            <span className="font-mono tabular-nums font-bold text-primary">
              {currentStep} of 3
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {WIZARD_STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isStepDone =
                (step.id === 1 && completionChecks.step1Done) ||
                (step.id === 2 && completionChecks.step2Done) ||
                (step.id === 3 && completionChecks.step3Done);
              const isPast = step.id < currentStep;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleJumpStep(step.id)}
                  className={`min-h-[46px] px-2.5 sm:px-3.5 py-2 rounded-xl border text-left transition-colors flex items-center gap-2 sm:gap-2.5 cursor-pointer ${
                    isActive
                      ? "bg-primary/8 border-primary text-on-surface"
                      : isPast || isStepDone
                        ? "bg-emerald-500/[0.06] border-emerald-500/40 text-on-surface hover:border-emerald-500/70"
                        : "bg-surface-container-low/60 border-outline-variant/50 text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-lg text-[11px] font-mono tabular-nums font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-primary text-on-primary"
                        : isPast || isStepDone
                          ? "bg-emerald-600 text-white"
                          : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {isPast || isStepDone ? (
                      <span className="material-symbols-outlined text-sm">
                        check
                      </span>
                    ) : (
                      step.id
                    )}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold truncate">
                    <span className="sm:hidden">{step.mobileLabel}</span>
                    <span className="hidden sm:inline">{step.shortLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Mobile Collapsible Storefront Preview Toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobilePreview((prev) => !prev)}
          aria-expanded={showMobilePreview}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/60 flex items-center justify-between gap-2 text-xs font-semibold text-on-surface cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-primary">
              visibility
            </span>
            <span>Preview Your Store Card</span>
          </span>
          <span className="material-symbols-outlined text-base text-on-surface-variant">
            {showMobilePreview ? "expand_less" : "expand_more"}
          </span>
        </button>

        {showMobilePreview && (
          <div className="mt-3">{renderLiveStorefrontPreview()}</div>
        )}
      </div>

      {/* Main Split Studio Grid: Wizard Form (Left 7 Cols) + Live Storefront Preview (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <form
          noValidate
          onSubmit={handleCreateStoreSubmit}
          className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-7 flex flex-col gap-6"
        >
          {/* Active Step Header */}
          <div className="pb-4 border-b border-outline-variant/40 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">
                  {activeStepMeta.icon}
                </span>
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-bold text-on-surface">
                  {activeStepMeta.title}
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                  {activeStepMeta.subtitle}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums text-on-surface-variant shrink-0 pt-1">
              Step {currentStep}
            </span>
          </div>

          {/* STEP 1 — Store Information */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="wizard-store-name"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Store Name <span className="text-error">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                    {form.name.length}/60
                  </span>
                </div>
                <input
                  id="wizard-store-name"
                  type="text"
                  maxLength={60}
                  value={form.name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Gadget BD"
                  className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-1 border ${
                    errors.name
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {errors.name && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="wizard-store-handle"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Store Handle <span className="text-error">*</span>
                  </label>
                  <span className="text-[11px] font-medium">
                    {isHandleValidFormat ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-[13px]">
                          check_circle
                        </span>
                        <span>Valid URL handle</span>
                      </span>
                    ) : !isHandleManuallyEdited && form.handle ? (
                      <span className="text-primary">Auto-generated</span>
                    ) : null}
                  </span>
                </div>
                <input
                  id="wizard-store-handle"
                  type="text"
                  maxLength={31}
                  value={form.handle}
                  aria-invalid={Boolean(errors.handle)}
                  onChange={(e) => updateField("handle", e.target.value)}
                  onBlur={handleHandleBlur}
                  placeholder="e.g. @gadget_bd"
                  className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface font-mono focus:outline-none focus:ring-1 border ${
                    errors.handle
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {errors.handle && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.handle}</span>
                  </p>
                )}

                <div className="mt-2.5 p-3 rounded-xl bg-surface-container-low/80 border border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <span className="text-[11px] text-on-surface-variant inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-primary">
                      link
                    </span>
                    <span>Your public store URL:</span>
                  </span>
                  <span className="text-xs font-mono font-semibold text-primary break-all">
                    {publicStoreUrl}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="wizard-store-tagline"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Store Tagline <span className="text-error">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                    {form.tagline.length}/200
                  </span>
                </div>
                <input
                  id="wizard-store-tagline"
                  type="text"
                  maxLength={200}
                  value={form.tagline}
                  aria-invalid={Boolean(errors.tagline)}
                  onChange={(e) => updateField("tagline", e.target.value)}
                  placeholder="Quality products, trusted service."
                  className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-1 border ${
                    errors.tagline
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {errors.tagline && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.tagline}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="wizard-store-description"
                    className="text-xs font-semibold text-on-surface"
                  >
                    Store Description <span className="text-error">*</span>
                  </label>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      form.description.length > 500
                        ? "text-error font-semibold"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {form.description.length}/500
                  </span>
                </div>
                <textarea
                  id="wizard-store-description"
                  rows={4}
                  maxLength={500}
                  value={form.description}
                  aria-invalid={Boolean(errors.description)}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe your business and what customers can expect..."
                  className={`w-full p-3.5 rounded-xl text-sm text-on-surface leading-relaxed focus:outline-none focus:ring-1 border ${
                    errors.description
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {errors.description ? (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.description}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-on-surface-variant">
                    Minimum 20 characters · Highlight product authenticity,
                    warranty, and service quality.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 — Store Branding */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/40">
                <div className="text-xs text-on-surface-variant">
                  {isSampleArtworkApplied
                    ? "Sample brand artwork is applied. Upload custom assets or remove sample."
                    : "Drag & drop or upload your logo and banner. See your storefront update live."}
                </div>
                <button
                  type="button"
                  aria-pressed={isSampleArtworkApplied}
                  onClick={handleToggleSampleArtwork}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isSampleArtworkApplied
                      ? "border-error/45 bg-error/[0.06] text-error hover:bg-error/[0.12]"
                      : "border-outline-variant/70 bg-surface-container-lowest hover:border-primary text-on-surface hover:text-primary"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-sm ${
                      isSampleArtworkApplied ? "text-error" : "text-primary"
                    }`}
                  >
                    {isSampleArtworkApplied ? "hide_image" : "image"}
                  </span>
                  <span>
                    {isSampleArtworkApplied
                      ? "Remove Sample Artwork"
                      : "Use Sample Artwork"}
                  </span>
                </button>
              </div>

              {/* Store Logo Upload + Preview */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragTarget("logoUrl");
                }}
                onDragLeave={() => setDragTarget("")}
                onDrop={(e) => handleDropImage(e, "logoUrl")}
                className={`p-4 sm:p-5 rounded-2xl border transition-colors space-y-4 ${
                  dragTarget === "logoUrl"
                    ? "bg-primary/[0.06] border-primary border-dashed"
                    : errors.logoUrl
                      ? "bg-error/[0.03] border-error"
                      : "bg-surface-container-low/50 border-outline-variant/60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      Store Logo <span className="text-error">*</span>
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Square 400 × 400 px recommended · JPG, PNG, or WebP (max
                      10 MB)
                    </p>
                  </div>
                  {form.logoUrl && !logoLoadError && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="material-symbols-outlined text-[14px]">
                        check_circle
                      </span>
                      <span>Ready</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest overflow-hidden shrink-0 flex items-center justify-center">
                    {!logoLoadError && form.logoUrl ? (
                      <img
                        src={form.logoUrl}
                        alt="Store logo preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-2xl text-outline">
                        add_photo_alternate
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <label className="flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/70 hover:border-primary text-xs font-semibold text-on-surface hover:text-primary inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
                      <span className="material-symbols-outlined text-base">
                        upload
                      </span>
                      <span>
                        {form.logoUrl ? "Replace Logo" : "Upload Store Logo"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageInput(e, "logoUrl")}
                        className="sr-only"
                      />
                    </label>

                    {form.logoUrl && (
                      <button
                        type="button"
                        onClick={() => handleClearImage("logoUrl")}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-outline-variant/60 hover:border-error/60 text-xs font-medium text-on-surface-variant hover:text-error inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">
                          delete
                        </span>
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                {errors.logoUrl && (
                  <p
                    role="alert"
                    className="flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.logoUrl}</span>
                  </p>
                )}
              </div>

              {/* Store Banner Upload + Preview */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragTarget("bannerUrl");
                }}
                onDragLeave={() => setDragTarget("")}
                onDrop={(e) => handleDropImage(e, "bannerUrl")}
                className={`p-4 sm:p-5 rounded-2xl border transition-colors space-y-4 ${
                  dragTarget === "bannerUrl"
                    ? "bg-primary/[0.06] border-primary border-dashed"
                    : errors.bannerUrl
                      ? "bg-error/[0.03] border-error"
                      : "bg-surface-container-low/50 border-outline-variant/60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      Store Banner <span className="text-error">*</span>
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Wide 1200 × 400 px recommended · JPG, PNG, or WebP (max 10
                      MB)
                    </p>
                  </div>
                  {form.bannerUrl && !bannerLoadError && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="material-symbols-outlined text-[14px]">
                        check_circle
                      </span>
                      <span>Ready</span>
                    </span>
                  )}
                </div>

                <div className="w-full h-28 sm:h-32 rounded-xl border border-outline-variant/60 bg-surface-container-lowest overflow-hidden flex items-center justify-center">
                  {!bannerLoadError && form.bannerUrl ? (
                    <img
                      src={form.bannerUrl}
                      alt="Store banner preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-xs text-outline px-4 text-center">
                      <span className="material-symbols-outlined text-2xl">
                        panorama
                      </span>
                      <span>
                        Drop your banner image here or click Upload below
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="flex-1 sm:flex-none min-h-[42px] px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/70 hover:border-primary text-xs font-semibold text-on-surface hover:text-primary inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
                    <span className="material-symbols-outlined text-base">
                      photo_camera
                    </span>
                    <span>
                      {form.bannerUrl
                        ? "Replace Banner"
                        : "Upload Store Banner"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageInput(e, "bannerUrl")}
                      className="sr-only"
                    />
                  </label>

                  {form.bannerUrl && (
                    <button
                      type="button"
                      onClick={() => handleClearImage("bannerUrl")}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-outline-variant/60 hover:border-error/60 text-xs font-medium text-on-surface-variant hover:text-error inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">
                        delete
                      </span>
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {errors.bannerUrl && (
                  <p
                    role="alert"
                    className="flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.bannerUrl}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3 — Contact & Location */}
          {currentStep === 3 && (
            <div className="space-y-5">
              {hasAppContact && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/40">
                  <div className="text-xs text-on-surface-variant">
                    {isAccountContactApplied
                      ? "Your verified merchant account email and phone are applied."
                      : "Prefill support email and phone from your approved merchant application."}
                  </div>
                  <button
                    type="button"
                    aria-pressed={isAccountContactApplied}
                    onClick={handleToggleAccountContact}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isAccountContactApplied
                        ? "border-error/45 bg-error/[0.06] text-error hover:bg-error/[0.12]"
                        : "border-outline-variant/70 bg-surface-container-lowest hover:border-primary text-on-surface hover:text-primary"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-sm ${
                        isAccountContactApplied ? "text-error" : "text-primary"
                      }`}
                    >
                      {isAccountContactApplied
                        ? "person_remove"
                        : "contact_mail"}
                    </span>
                    <span>
                      {isAccountContactApplied
                        ? "Remove Account Contact"
                        : "Use Account Contact"}
                    </span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label
                    htmlFor="wizard-contact-email"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Contact Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="wizard-contact-email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="support@gadgetbd.nexus.market"
                    className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-1 border ${
                      errors.email
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                  {errors.email && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        error
                      </span>
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="wizard-contact-phone"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Contact Phone <span className="text-error">*</span>
                  </label>
                  <input
                    id="wizard-contact-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+880 1711-904820"
                    className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface font-mono focus:outline-none focus:ring-1 border ${
                      errors.phone
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                  {errors.phone && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        error
                      </span>
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="wizard-support-hours"
                  className="block text-xs font-semibold text-on-surface mb-1.5"
                >
                  Support Hours <span className="text-error">*</span>
                </label>
                <input
                  id="wizard-support-hours"
                  type="text"
                  maxLength={100}
                  value={form.supportHours}
                  aria-invalid={Boolean(errors.supportHours)}
                  onChange={(e) => updateField("supportHours", e.target.value)}
                  placeholder="Sat – Thu, 9:00 AM – 8:00 PM"
                  className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-1 border ${
                    errors.supportHours
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-on-surface-variant mr-1">
                    Quick select:
                  </span>
                  {OPERATING_HOURS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateField("supportHours", preset)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                        form.supportHours === preset
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-outline-variant/60 bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                {errors.supportHours && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.supportHours}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wizard-business-address"
                  className="block text-xs font-semibold text-on-surface mb-1.5"
                >
                  Business Address <span className="text-error">*</span>
                </label>
                <input
                  id="wizard-business-address"
                  type="text"
                  autoComplete="street-address"
                  maxLength={250}
                  value={form.address}
                  aria-invalid={Boolean(errors.address)}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="Chattogram Computer City (1st Floor 1401), Sk. Mujib Road, Chowmuhony, Chattogram"
                  className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-1 border ${
                    errors.address
                      ? "bg-error/[0.04] border-error focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                  }`}
                />
                {errors.address && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.address}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                {/* Custom Styled Searchable City Dropdown */}
                <div ref={cityDropdownRef} className="relative">
                  <label
                    htmlFor="wizard-city-trigger"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    City <span className="text-error">*</span>
                  </label>
                  <button
                    id="wizard-city-trigger"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isCityDropdownOpen}
                    aria-invalid={Boolean(errors.city)}
                    onClick={() => {
                      setIsCityDropdownOpen((prev) => !prev);
                      setCitySearch("");
                    }}
                    className={`w-full h-11 px-3.5 rounded-xl text-sm flex items-center justify-between gap-2 border transition-colors cursor-pointer ${
                      errors.city
                        ? "bg-error/[0.04] border-error text-on-surface"
                        : isCityDropdownOpen
                          ? "bg-surface-container-low border-primary ring-1 ring-primary text-on-surface"
                          : "bg-surface-container-low border-outline-variant/60 hover:border-outline text-on-surface"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-base text-on-surface-variant shrink-0">
                        location_city
                      </span>
                      <span
                        className={`truncate ${
                          form.city.trim()
                            ? "text-on-surface font-medium"
                            : "text-outline"
                        }`}
                      >
                        {form.city.trim() || "Select your city"}
                      </span>
                    </span>
                    <span className="material-symbols-outlined text-lg text-on-surface-variant shrink-0">
                      {isCityDropdownOpen ? "expand_less" : "expand_more"}
                    </span>
                  </button>

                  {isCityDropdownOpen && (
                    <div
                      role="listbox"
                      aria-label="Select Bangladesh city"
                      className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface-container-lowest border border-outline-variant/70 rounded-xl shadow-xl overflow-hidden"
                    >
                      <div className="p-2 border-b border-outline-variant/40">
                        <div className="relative">
                          <span className="material-symbols-outlined text-sm text-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                            search
                          </span>
                          <input
                            type="text"
                            autoFocus
                            value={citySearch}
                            onChange={(e) => setCitySearch(e.target.value)}
                            placeholder="Search city..."
                            className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>

                      <div className="max-h-52 overflow-y-auto py-1">
                        {filteredCities.map((cityOption) => {
                          const isSelected = form.city.trim() === cityOption;
                          return (
                            <button
                              key={cityOption}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                updateField("city", cityOption);
                                setIsCityDropdownOpen(false);
                                setCitySearch("");
                              }}
                              className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-primary/10 text-primary font-semibold"
                                  : "text-on-surface hover:bg-surface-container-low"
                              }`}
                            >
                              <span>{cityOption}</span>
                              {isSelected && (
                                <span className="material-symbols-outlined text-sm text-primary shrink-0">
                                  check
                                </span>
                              )}
                            </button>
                          );
                        })}

                        {citySearch.trim().length >= 2 &&
                          !BD_CITIES.some(
                            (c) =>
                              c.toLowerCase() ===
                              citySearch.trim().toLowerCase(),
                          ) && (
                            <button
                              type="button"
                              onClick={() => {
                                updateField("city", citySearch.trim());
                                setIsCityDropdownOpen(false);
                                setCitySearch("");
                              }}
                              className="w-full px-3.5 py-2.5 text-left text-xs text-primary font-semibold hover:bg-primary/[0.06] border-t border-outline-variant/40 flex items-center gap-1.5 cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-sm">
                                add
                              </span>
                              <span>Use &ldquo;{citySearch.trim()}&rdquo;</span>
                            </button>
                          )}

                        {filteredCities.length === 0 &&
                          citySearch.trim().length < 2 && (
                            <p className="px-3.5 py-3 text-xs text-on-surface-variant text-center">
                              Type at least 2 characters to add a city.
                            </p>
                          )}
                      </div>
                    </div>
                  )}

                  {errors.city && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        error
                      </span>
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="wizard-postal-code"
                    className="block text-xs font-semibold text-on-surface mb-1.5"
                  >
                    Postal Code <span className="text-error">*</span>
                  </label>
                  <input
                    id="wizard-postal-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="postal-code"
                    value={form.postalCode}
                    aria-invalid={Boolean(errors.postalCode)}
                    onChange={(e) =>
                      updateField(
                        "postalCode",
                        e.target.value.replace(/[^\d]/g, "").slice(0, 4),
                      )
                    }
                    placeholder="4100"
                    className={`w-full h-11 px-3.5 rounded-xl text-sm text-on-surface font-mono focus:outline-none focus:ring-1 border ${
                      errors.postalCode
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                  {errors.postalCode ? (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        error
                      </span>
                      <span>{errors.postalCode}</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-on-surface-variant">
                      4-digit Bangladesh postal code
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Highlighted Step Validation Error Summary (Always Below Input Fields & Directly Above Buttons) */}
          {stepAlert && (
            <div
              role="alert"
              className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-error/45 bg-error/[0.08] text-error text-xs"
            >
              <span className="material-symbols-outlined text-base shrink-0 mt-0.5">
                error
              </span>
              <div className="min-w-0">
                <p className="font-bold">Please review required fields</p>
                <p className="mt-0.5 leading-relaxed">{stepAlert}</p>
              </div>
            </div>
          )}

          {/* Wizard Footer: Save & Continue Later + Step Controls */}
          <div className="pt-4 border-t border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
              <span>You can save and continue later.</span>
              <button
                type="button"
                onClick={handleSaveLater}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                {draftSavedNotice ? "Draft Saved" : "Save Draft"}
              </button>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
              {currentStep > 1 && (
                <button
                  key="wizard-btn-prev"
                  type="button"
                  onClick={handlePrevStep}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs sm:text-sm font-semibold text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">
                    arrow_back
                  </span>
                  <span>
                    {currentStep === 2
                      ? "Back to Store Info"
                      : "Back to Branding"}
                  </span>
                </button>
              )}

              {currentStep < 3 ? (
                <button
                  key="wizard-btn-next"
                  type="button"
                  onClick={handleNextStep}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span>
                    {currentStep === 1
                      ? "Continue to Branding"
                      : "Continue to Contact & Location"}
                  </span>
                  <span className="material-symbols-outlined text-base">
                    arrow_forward
                  </span>
                </button>
              ) : (
                <button
                  key="wizard-btn-submit"
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-base">
                    add_business
                  </span>
                  <span>
                    {isSubmitting ? "Creating Store..." : "Create Store"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Sticky Live Storefront Preview Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-6">
          {renderLiveStorefrontPreview()}
        </div>
      </div>
    </div>
  );
};
