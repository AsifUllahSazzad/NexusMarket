import { useState, useEffect, useMemo, useRef } from "react";

const EMPTY_STORE_FORM = {
  name: "",
  handle: "",
  tagline: "",
  description: "",
  email: "",
  phone: "",
  supportHours: "",
  address: "",
  city: "",
  postalCode: "",
  logoUrl: "",
  bannerUrl: "",
};

const OPERATING_HOURS_PRESETS = [
  "Sat – Thu, 9:00 AM – 8:00 PM BST",
  "Daily, 10:00 AM – 10:00 PM BST",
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
  "Savar",
];

const deriveHandleFromName = (name) => {
  const slug = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
  return slug ? `@${slug}` : "";
};

export const MerchantStoreProfileView = ({
  profile,
  sampleProfile,
  mode = "update",
  application = {},
  onSaveProfile,
  onOpenPublicStore,
}) => {
  // console.log(sampleProfile)

  const isCreateMode = mode === "create";
  const activeProfile = isCreateMode ? null : profile;

  const mapStoreProfileToForm = (rawProfile) => {
    const source = rawProfile || {};

    return {
      name: String(source.name ?? source.storeName ?? source.store_name ?? ""),
      handle: String(source.handle ?? source.store_handle ?? ""),
      tagline: String(source.tagline ?? ""),
      description: String(source.description ?? ""),

      email: String(
        source.contactEmail ?? source.contact_email ?? source.email ?? "",
      ),

      phone: String(
        source.contactPhone ?? source.contact_phone ?? source.phone ?? "",
      ),

      supportHours: String(source.supportHours ?? source.support_hours ?? ""),
      address: String(source.address ?? ""),
      city: String(source.city ?? ""),
      postalCode: String(source.postalCode ?? source.postal_code ?? ""),
      logoUrl: String(
        source.logoUrl ?? source.storeLogo ?? source.logo_url ?? "",
      ),
      bannerUrl: String(
        source.bannerUrl ?? source.storeBanner ?? source.banner_url ?? "",
      ),
    };
  };

  const buildInitialForm = () => {
    if (isCreateMode) {
      return { ...EMPTY_STORE_FORM };
    }
    return {
      ...EMPTY_STORE_FORM,
      ...mapStoreProfileToForm(activeProfile),
    };
  };

  const [form, setForm] = useState(() => buildInitialForm());
  const [preSampleForm, setPreSampleForm] = useState(null);
  const [isSampleFilled, setIsSampleFilled] = useState(false);
  const [isHandleManuallyEdited, setIsHandleManuallyEdited] = useState(
    () => !isCreateMode,
  );
  const [logoError, setLogoError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const cityDropdownRef = useRef(null);

  useEffect(() => {
    setForm(buildInitialForm());
    setPreSampleForm(null);
    setIsSampleFilled(false);
    setIsHandleManuallyEdited(!isCreateMode);
    setLogoError(false);
    setBannerError(false);
    setErrors({});
    setSubmitError("");
    setIsSubmitting(false);
    setIsCityDropdownOpen(false);
    setCitySearch("");
  }, [mode, activeProfile]);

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
    if (submitError) {
      setSubmitError("");
    }
  };

  const updateField = (field, value) => {
    if (field === "name" && isCreateMode && !isHandleManuallyEdited) {
      const suggestedHandle = deriveHandleFromName(value);
      setForm((prev) => ({
        ...prev,
        name: value,
        handle: suggestedHandle,
      }));
      clearFieldError("name");
      clearFieldError("handle");
      return;
    }

    if (field === "handle") {
      if (!isCreateMode) return;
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

  const handleImageUpload = (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Please select a valid image file (JPG, PNG, or WebP).",
      }));
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [field]: "Image file must be smaller than 10 MB.",
      }));
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, [field]: reader.result }));
        if (field === "logoUrl") setLogoError(false);
        if (field === "bannerUrl") setBannerError(false);
        clearFieldError(field);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleToggleSample = () => {
    if (!sampleProfile) return;
    if (isSampleFilled) {
      setForm(preSampleForm || buildInitialForm());
      setPreSampleForm(null);
      setIsSampleFilled(false);
      setIsHandleManuallyEdited(false);
    } else {
      setPreSampleForm(form);
      setForm({ ...EMPTY_STORE_FORM, ...mapStoreProfileToForm(sampleProfile) });
      setIsSampleFilled(true);
      setIsHandleManuallyEdited(true);
    }
    setLogoError(false);
    setBannerError(false);
    setErrors({});
    setSubmitError("");
  };

  const handleUseAccountContact = () => {
    const appEmail = application?.email?.trim() || "";
    const appPhone = application?.phone?.trim() || "";
    if (!appEmail && !appPhone) return;

    setForm((prev) => ({
      ...prev,
      email: appEmail || prev.email,
      phone: appPhone || prev.phone,
    }));
    if (appEmail) clearFieldError("email");
    if (appPhone) clearFieldError("phone");
  };

  // Store Profile Validation
  const validateStoreForm = (storeProfileData) => {
    const nextErrors = {};

    // console.log("Store Validation", storeProfileData);

    const {
      storeBanner = "",
      storeLogo = "",
      storeName = "",
      handle = "",
      tagline = "",
      description = "",
      email = "",
      phone = "",
      address = "",
      city = "",
      postalCode = "",
      supportHours = "",
    } = storeProfileData;

    // Support Hours
    if (!supportHours) {
      nextErrors.supportHours = "Operating Hours are required.";
    } else if (supportHours.length < 4) {
      nextErrors.supportHours =
        "Enter valid Operating Hours (e.g. Sat – Thu, 9:00 AM – 8:00 PM).";
    } else if (supportHours.length > 100) {
      nextErrors.supportHours = "Operating Hours cannot exceed 100 characters.";
    }

    if (!storeBanner) {
      nextErrors.bannerUrl = "Store banner is required.";
    } else if (bannerError) {
      nextErrors.bannerUrl = "Could not load store banner image.";
    }

    if (!storeLogo) {
      nextErrors.logoUrl = "Store logo is required.";
    } else if (logoError) {
      nextErrors.logoUrl = "Could not load store logo image.";
    }

    // Store name
    const storeNameRegex = /^[A-Za-z0-9 _-]+$/;
    if (!storeName) {
      nextErrors.name = "Store Name is required.";
    } else if (!storeNameRegex.test(storeName)) {
      nextErrors.name =
        "Store Name can only contain letters, numbers, spaces, hyphens (-) and underscores (_).";
    } else if (storeName.length < 4) {
      nextErrors.name = "Store Name must be at least 4 characters.";
    } else if (storeName.length > 60) {
      nextErrors.name = "Store Name cannot exceed 60 characters.";
    }

    // Tagline
    if (!tagline) {
      nextErrors.tagline = "Store Tagline is required.";
    } else if (tagline.length < 5) {
      nextErrors.tagline = "Store Tagline must be at least 5 characters.";
    } else if (tagline.length > 200) {
      nextErrors.tagline = "Store Tagline cannot exceed 200 characters.";
    }

    // Description
    if (!description) {
      nextErrors.description = "Store Description is required.";
    } else if (description.length < 20) {
      nextErrors.description =
        "Store Description must be at least 20 characters.";
    } else if (description.length > 500) {
      nextErrors.description =
        "Store Description cannot exceed 500 characters.";
    }

    // Email
    if (!email) {
      nextErrors.email = "Support email is required.";
    } else if (email === "support@gadgetbd.nexus.market") {
      nextErrors.email =
        "This is a sample email. Please enter your own contact email.";
    } else if (
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      nextErrors.email = "Enter a valid support email address.";
    }

    const phoneDigits = phone.replace(/[\s-]/g, "").replace(/^(\+?880|0)/, "");

    if (!phoneDigits) {
      nextErrors.phone = "Contact phone number is required.";
    } else if (phoneDigits === "1711904820") {
      nextErrors.phone =
        "This is a sample number. Please enter your own contact number.";
    } else if (!/^1[3-9]\d{8}$/.test(phoneDigits)) {
      nextErrors.phone =
        "Enter a valid Bangladesh mobile number (e.g. 01711904820).";
    }

    if (!address) {
      nextErrors.address = "Street address is required.";
    } else if (address.length < 5) {
      nextErrors.address = "Address must be at least 5 characters.";
    } else if (address.length > 250) {
      nextErrors.address = "Address cannot exceed 250 characters.";
    }

    if (!city) {
      nextErrors.city = "City is required.";
    } else if (city.length < 2) {
      nextErrors.city = "City must be at least 2 characters.";
    } else if (city.length > 100) {
      nextErrors.city = "City cannot exceed 100 characters.";
    }

    if (!postalCode) {
      nextErrors.postalCode = "Postal code is required.";
    } else if (!/^\d{4}$/.test(postalCode)) {
      nextErrors.postalCode = "Postal code must contain exactly 4 digits.";
    }

    return nextErrors;
  };

  const normalizeStoreForm = (rawForm) => {
    const lockedHandle =
      !isCreateMode && (activeProfile?.handle ?? activeProfile?.store_handle)
        ? String(activeProfile.handle ?? activeProfile.store_handle)
        : rawForm.handle;
    let handle = lockedHandle?.trim() || "";

    if (handle && !handle.startsWith("@")) {
      handle = `@${handle}`;
    }

    const normalizedPhone = (rawForm.phone || "").replace(/[\s-]/g, "").trim();

    return {
      storeBanner: rawForm.bannerUrl?.trim() || "",
      storeLogo: rawForm.logoUrl?.trim() || "",
      storeName: rawForm.name?.trim() || "",
      handle: handle.toLowerCase(),
      tagline: rawForm.tagline?.trim() || "",
      description: rawForm.description?.trim() || "",
      email: rawForm.email?.trim().toLowerCase() || "",
      phone: normalizedPhone,
      supportHours: rawForm.supportHours?.trim() || "",
      address: rawForm.address?.trim() || "",
      city: rawForm.city?.trim() || "",
      postalCode: rawForm.postalCode?.trim() || "",
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const storeProfileData = normalizeStoreForm(form);
    const validationErrors = validateStoreForm(storeProfileData);
    setErrors(validationErrors);

    console.log(validationErrors);

    const errorCount = Object.keys(validationErrors).length;
    if (errorCount > 0) {
      setSubmitError(
        `Please review ${errorCount} highlighted field${errorCount === 1 ? "" : "s"} before ${isCreateMode ? "creating" : "updating"} your store profile.`,
      );
      return;
    }

    console.log(storeProfileData);

    setSubmitError("");
    setIsSubmitting(true);

    try {
      await onSaveProfile({
        ...storeProfileData,
        name: storeProfileData.storeName,
        logoUrl: storeProfileData.storeLogo,
        bannerUrl: storeProfileData.storeBanner,
      });
    } catch (error) {
      setSubmitError(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const requiredProgress = useMemo(() => {
    const checks = [
      Boolean(form.bannerUrl && !bannerError),
      Boolean(form.logoUrl && !logoError),
      Boolean(form.name.trim().length >= 4),
      Boolean(/^@[a-zA-Z0-9-_]{3,30}$/.test(form.handle.trim())),
      Boolean(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())),
      Boolean(
        /^(\+8801[3-9]\d{8}|01[3-9]\d{8})$/.test(
          form.phone.replace(/[\s-]/g, "").trim(),
        ),
      ),
      Boolean(form.address.trim().length >= 5),
      Boolean(form.city.trim().length >= 2),
      Boolean(/^\d{4}$/.test(form.postalCode.trim())),
    ];
    const completed = checks.filter(Boolean).length;
    return {
      completed,
      total: checks.length,
      percent: Math.round((completed / checks.length) * 100),
    };
  }, [form, bannerError, logoError]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return BD_CITIES;
    return BD_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [citySearch]);

  const displayName = form.name?.trim() || "Your Store Name";
  const displayHandle = form.handle?.trim() || "@your_store";
  const cleanHandleSlug = displayHandle.replace(/^@/, "") || "your_store";
  const displayCity = form.city?.trim() || "Dhaka";
  const hasAppContact = Boolean(application?.email || application?.phone);

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 sm:gap-6 text-xs"
    >
      {/* Store Setup Readiness & Quick Helpers (Create Mode) */}
      {isCreateMode && (
        <section
          aria-label="Store setup readiness"
          className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-on-surface">
                  Storefront Setup Checklist
                </h2>
                <span className="text-xs font-semibold font-mono text-primary tabular-nums">
                  {requiredProgress.completed} / {requiredProgress.total}{" "}
                  Required Ready
                </span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Complete your storefront visuals, customer support channels, and
                pickup address to publish your seller store.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
              {hasAppContact && (
                <button
                  type="button"
                  onClick={handleUseAccountContact}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-outline-variant/70 bg-surface-container-low hover:bg-surface-container hover:border-primary/60 text-xs font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm text-primary">
                    contact_mail
                  </span>
                  <span>Use Account Contact</span>
                </button>
              )}

              {sampleProfile && (
                <button
                  type="button"
                  aria-pressed={isSampleFilled}
                  onClick={handleToggleSample}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    isSampleFilled
                      ? "border-primary bg-primary/10 text-primary hover:bg-primary/15"
                      : "border-outline-variant/70 bg-surface-container-low hover:bg-surface-container hover:border-primary text-on-surface hover:text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {isSampleFilled ? "close" : "auto_fix_high"}
                  </span>
                  <span>
                    {isSampleFilled
                      ? "Clear Sample Details"
                      : "Autofill Sample Details"}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                requiredProgress.completed === requiredProgress.total
                  ? "bg-emerald-500"
                  : "bg-primary"
              }`}
              style={{ width: `${requiredProgress.percent}%` }}
            />
          </div>
        </section>
      )}

      {/* Store Banner & Logo Live Storefront Preview Card */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden">
        <div
          className={`relative h-44 sm:h-56 bg-surface-container-low overflow-hidden ${
            errors.bannerUrl ? "ring-2 ring-inset ring-error/75" : ""
          }`}
        >
          {!bannerError && form.bannerUrl ? (
            <img
              src={form.bannerUrl}
              alt={`${displayName} store banner`}
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center text-center text-white/85 px-4 gap-1.5">
              <span className="material-symbols-outlined text-3xl text-white/75">
                storefront
              </span>
              <span className="text-sm font-semibold">
                {displayName} Cover Banner
              </span>
              <span className="text-[11px] text-white/65">
                Recommended 1200 × 400 px · JPG, PNG, or WebP up to 10 MB
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2">
              <label
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap shrink-0 border ${
                  errors.bannerUrl
                    ? "bg-surface-container-lowest border-error text-error hover:bg-error/[0.06]"
                    : "bg-surface-container-lowest/95 hover:bg-surface-container-lowest border-transparent text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  photo_camera
                </span>
                <span>
                  {form.bannerUrl ? "Change Banner" : "Upload Banner"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "bannerUrl")}
                  className="sr-only"
                />
              </label>
            </div>

            {errors.bannerUrl && (
              <p
                role="alert"
                className="flex items-center gap-1 text-[11px] font-medium text-error bg-surface-container-lowest border border-error/40 px-2.5 py-1 rounded-lg shadow-sm"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{errors.bannerUrl}</span>
              </p>
            )}
          </div>
        </div>

        {/* Store Avatar, Live Preview Metadata & Logo Controls */}
        <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-0 flex flex-col lg:flex-row lg:items-end justify-between gap-4 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4 min-w-0 -mt-10 sm:-mt-12">
            <div
              className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-surface-container-lowest bg-surface-container-low overflow-hidden shrink-0 shadow-md ${
                errors.logoUrl ? "ring-2 ring-error" : ""
              }`}
            >
              {!logoError && form.logoUrl ? (
                <img
                  src={form.logoUrl}
                  alt={`${displayName} logo`}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary text-on-primary flex items-center justify-center font-bold text-xl sm:text-2xl select-none">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="pt-1 sm:pt-12 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-on-surface truncate">
                  {displayName}
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="material-symbols-outlined text-[14px]">
                    verified
                  </span>
                  <span>Verified Seller</span>
                </span>
              </div>

              <p className="text-xs text-on-surface-variant truncate">
                <span className="font-mono">{displayHandle}</span> ·{" "}
                {displayCity}
              </p>

              <p className="text-[11px] text-primary font-mono truncate">
                nexus.market/store/{cleanHandleSlug}
              </p>

              {form.tagline.trim() && (
                <p className="text-xs text-on-surface-variant line-clamp-2 max-w-xl pt-0.5">
                  {form.tagline}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-start lg:items-end gap-1.5 shrink-0">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
              <label
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  errors.logoUrl
                    ? "border-error bg-error/[0.04] text-error hover:bg-error/[0.08]"
                    : "border-outline-variant/70 hover:border-primary bg-surface-container-low hover:bg-surface-container text-on-surface hover:text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  upload
                </span>
                <span>
                  {form.logoUrl ? "Change Logo" : "Upload Store Logo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "logoUrl")}
                  className="sr-only"
                />
              </label>

              {!isCreateMode && onOpenPublicStore && (
                <button
                  type="button"
                  onClick={onOpenPublicStore}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary/15 text-xs font-semibold text-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">
                    store
                  </span>
                  <span>View Public Store Page</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-on-surface-variant">
              Square logo (400 × 400 px recommended · Max 10 MB)
            </p>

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
        </div>
      </section>

      {/* Store Details Two-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Identity & Description */}
        <section className="xl:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-outline-variant/40 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-on-surface">
                Store Identity & Description
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Public brand details shown to shoppers across NexusMarket
                storefronts and search.
              </p>
            </div>
            <span className="material-symbols-outlined text-xl text-primary shrink-0">
              storefront
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="store-name"
                  className="font-medium text-on-surface"
                >
                  Store Name <span className="text-error">*</span>
                </label>
                <span className="text-[11px] text-on-surface-variant tabular-nums">
                  {form.name.length}/60
                </span>
              </div>
              <input
                id="store-name"
                type="text"
                maxLength={60}
                value={form.name}
                aria-invalid={Boolean(errors.name)}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. SonicHub Official"
                className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface focus:outline-none focus:ring-1 border ${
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
                  htmlFor="store-handle"
                  className="font-medium text-on-surface"
                >
                  Store Handle{" "}
                  {isCreateMode && <span className="text-error">*</span>}
                </label>
                {!isCreateMode ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant font-medium">
                    <span className="material-symbols-outlined text-[13px]">
                      lock
                    </span>
                    <span>Locked</span>
                  </span>
                ) : (
                  !isHandleManuallyEdited &&
                  form.handle && (
                    <span className="text-[11px] text-primary">
                      Auto-generated
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <input
                  id="store-handle"
                  type="text"
                  maxLength={31}
                  value={form.handle}
                  readOnly={!isCreateMode}
                  disabled={!isCreateMode}
                  aria-readonly={!isCreateMode}
                  aria-invalid={Boolean(errors.handle)}
                  onChange={(e) => updateField("handle", e.target.value)}
                  onBlur={isCreateMode ? handleHandleBlur : undefined}
                  placeholder="e.g. @sonichub_bd"
                  className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs font-mono border ${
                    !isCreateMode
                      ? "pr-9 bg-surface-container border-outline-variant/50 text-on-surface-variant cursor-not-allowed select-all focus:outline-none"
                      : errors.handle
                        ? "bg-error/[0.04] border-error text-on-surface focus:outline-none focus:ring-1 focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  }`}
                />
                {!isCreateMode && (
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[16px] text-on-surface-variant/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    lock
                  </span>
                )}
              </div>
              {errors.handle ? (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                >
                  <span className="material-symbols-outlined text-[14px] shrink-0">
                    error
                  </span>
                  <span>{errors.handle}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  {isCreateMode
                    ? "3–30 characters using letters, numbers, hyphens, or underscores."
                    : "Store handle is permanent and cannot be changed after creation."}
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="store-tagline"
                className="font-medium text-on-surface"
              >
                Short Tagline
              </label>
              <span className="text-[11px] text-on-surface-variant tabular-nums">
                {form.tagline.length}/200
              </span>
            </div>
            <input
              id="store-tagline"
              type="text"
              maxLength={200}
              value={form.tagline}
              aria-invalid={Boolean(errors.tagline)}
              onChange={(e) => updateField("tagline", e.target.value)}
              placeholder="e.g. Direct-from-maker spatial acoustics & precision desk hardware."
              className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface focus:outline-none focus:ring-1 border ${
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
                htmlFor="store-description"
                className="font-medium text-on-surface"
              >
                Store Description
              </label>
              <span className="text-[11px] text-on-surface-variant tabular-nums">
                {form.description.length}/2000
              </span>
            </div>
            <textarea
              id="store-description"
              rows={5}
              maxLength={2000}
              value={form.description}
              aria-invalid={Boolean(errors.description)}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe your product specialty, brand warranty, authenticity guarantee, and dispatch commitments..."
              className={`w-full p-3.5 rounded-xl text-sm sm:text-xs text-on-surface leading-relaxed focus:outline-none focus:ring-1 border ${
                errors.description
                  ? "bg-error/[0.04] border-error focus:ring-error"
                  : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
              }`}
            />
            {errors.description && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{errors.description}</span>
              </p>
            )}
          </div>
        </section>

        {/* Contact Information & Pickup Address */}
        <section className="xl:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-outline-variant/40 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-on-surface">
                Contact & Store Address
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Used for nationwide courier pickups, returns, and buyer
                inquiries.
              </p>
            </div>
            <span className="material-symbols-outlined text-xl text-primary shrink-0">
              location_on
            </span>
          </div>

          <div>
            <label
              htmlFor="store-email"
              className="block font-medium text-on-surface mb-1.5"
            >
              Support Email <span className="text-error">*</span>
            </label>
            <input
              id="store-email"
              type="email"
              autoComplete="email"
              value={form.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="support@yourstore.nexus.market"
              className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface focus:outline-none focus:ring-1 border ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <label
                htmlFor="store-phone"
                className="block font-medium text-on-surface mb-1.5"
              >
                Contact Phone <span className="text-error">*</span>
              </label>
              <input
                id="store-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.phone}
                aria-invalid={Boolean(errors.phone)}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+880 1711-904820"
                className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface font-mono focus:outline-none focus:ring-1 border ${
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

            <div>
              <label
                htmlFor="store-hours"
                className="block font-medium text-on-surface mb-1.5"
              >
                Operating Hours <span className="text-error">*</span>
              </label>

              <input
                id="store-hours"
                type="text"
                maxLength={100}
                value={form.supportHours}
                aria-invalid={Boolean(errors.supportHours)}
                aria-describedby={
                  errors.supportHours ? "store-hours-error" : undefined
                }
                onChange={(e) => updateField("supportHours", e.target.value)}
                placeholder="Sat – Thu, 9:00 AM – 8:00 PM"
                className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface focus:outline-none focus:ring-1 border transition-colors ${
                  errors.supportHours
                    ? "bg-error/[0.04] border-error focus:ring-error"
                    : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                }`}
              />

              {errors.supportHours && (
                <p
                  id="store-hours-error"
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
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-on-surface-variant mr-1">
              Quick hours:
            </span>
            {OPERATING_HOURS_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => updateField("supportHours", preset)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                  form.supportHours === preset
                    ? "border-primary bg-primary/10 text-primary font-semibold"
                    : "border-outline-variant/60 bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:border-outline"
                }`}
              >
                {preset.replace(" BST", "")}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="store-address"
              className="block font-medium text-on-surface mb-1.5"
            >
              Street Address <span className="text-error">*</span>
            </label>
            <input
              id="store-address"
              type="text"
              autoComplete="street-address"
              value={form.address}
              aria-invalid={Boolean(errors.address)}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Level 4, Suite 402, Multiplan Center"
              className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface focus:outline-none focus:ring-1 border ${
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
            <div ref={cityDropdownRef} className="relative">
              <label
                htmlFor="store-city-trigger"
                className="block font-medium text-on-surface mb-1.5"
              >
                City <span className="text-error">*</span>
              </label>
              <button
                id="store-city-trigger"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isCityDropdownOpen}
                aria-invalid={Boolean(errors.city)}
                onClick={() => {
                  setIsCityDropdownOpen((prev) => !prev);
                  setCitySearch("");
                }}
                className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs flex items-center justify-between gap-2 border transition-colors cursor-pointer ${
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
                          c.toLowerCase() === citySearch.trim().toLowerCase(),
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
                htmlFor="store-postal-code"
                className="block font-medium text-on-surface mb-1.5"
              >
                Postal Code <span className="text-error">*</span>
              </label>
              <input
                id="store-postal-code"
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
                placeholder="1205"
                className={`w-full h-11 px-3.5 rounded-xl text-sm sm:text-xs text-on-surface font-mono focus:outline-none focus:ring-1 border ${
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
        </section>

        {/* Full-Width Action & Validation Footer */}
        <section className="xl:col-span-12 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl border border-error/35 bg-error/[0.08] text-error"
            >
              <span className="material-symbols-outlined text-base shrink-0 mt-0.5">
                error
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-xs">
                  {isCreateMode
                    ? "Unable to create store profile"
                    : "Unable to update store profile"}
                </p>
                <p className="text-[11px] mt-0.5 leading-snug">{submitError}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs text-on-surface-variant min-w-0">
              <span
                className={`material-symbols-outlined text-lg shrink-0 mt-0.5 ${
                  requiredProgress.completed === requiredProgress.total
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-primary"
                }`}
              >
                {requiredProgress.completed === requiredProgress.total
                  ? "check_circle"
                  : "info"}
              </span>
              <div className="space-y-0.5">
                <p className="font-semibold text-on-surface">
                  {requiredProgress.completed === requiredProgress.total
                    ? isCreateMode
                      ? "All required details ready to launch"
                      : "All required storefront fields valid"
                    : `${requiredProgress.completed} of ${requiredProgress.total} required store details completed`}
                </p>
                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                  {isCreateMode
                    ? "Saving creates your public NexusMarket storefront and unlocks product listing & order management."
                    : "Updates reflect immediately on your public NexusMarket storefront and courier pickup slips."}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-[46px] justify-center px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">
                {isCreateMode ? "add_business" : "save"}
              </span>
              <span>
                {isSubmitting
                  ? "Saving..."
                  : isCreateMode
                    ? "Create Store Profile"
                    : "Update Store Profile"}
              </span>
            </button>
          </div>
        </section>
      </div>
    </form>
  );
};
