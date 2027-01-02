import { useState, useEffect, useMemo, useRef } from "react";
import { formatMonthYear } from "./BuyerNormalization";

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

const BuyerProfile = ({
  profile,
  onSaveProfile,
  onNavigateRoute,
  emailError,
  onEmailChange,
}) => {
  // console.log("Buyer Profile: ", profile.buyer_addresses[0].delivery_city);

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: profile?.full_name || "",
    email: profile?.email || "",
    phone: profile?.mobile_phone || "",
    deliveryCity: profile?.buyer_addresses[0]?.delivery_city || "",
    avatarUrl: profile?.buyer_profile_picture || "",
  });
  const [errors, setErrors] = useState({});
  const [avatarError, setAvatarError] = useState("");
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const cityDropdownRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm({
      fullName: profile?.full_name || "",
      email: profile?.email || "",
      phone: profile?.mobile_phone || "",
      deliveryCity: profile?.buyer_addresses[0]?.delivery_city || "",
      avatarUrl: profile?.buyer_profile_picture || "",
    });
    setAvatarBroken(false);
  }, [profile]);

  useEffect(() => {
    if (!isCityDropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (
        cityDropdownRef.current &&
        !cityDropdownRef.current.contains(event.target)
      ) {
        setIsCityDropdownOpen(false);
        setCitySearch("");
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCityDropdownOpen(false);
        setCitySearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCityDropdownOpen]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return BD_CITIES;
    return BD_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [citySearch]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    // Clear local validation error
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }

    // Clear backend email error when email changes
    if (field === "email") {
      onEmailChange?.();
    }
  };

  const handleCancel = () => {
    setForm({
      fullName: profile?.full_name || "",
      email: profile?.email || "",
      phone: profile?.mobile_phone || "",
      deliveryCity: profile?.buyer_addresses[0]?.delivery_city || "",
      avatarUrl: profile?.buyer_profile_picture || "",
    });
    setErrors({});
    setAvatarError("");
    setAvatarBroken(false);
    setIsCityDropdownOpen(false);
    setCitySearch("");
    setIsEditing(false);
  };

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }

    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setAvatarError("Image size must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setAvatarError("Could not read this image file. Please try another.");
        return;
      }
      const nextUrl = reader.result;
      setAvatarError("");
      setAvatarBroken(false);
      setForm((prev) => ({ ...prev, avatarUrl: nextUrl }));
      if (!isEditing) {
        onSaveProfile({
          ...profile,
          avatarUrl: nextUrl,
        });
      }
    };
    reader.onerror = () => {
      setAvatarError("Could not read this image file. Please try another.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarError("");
    setAvatarBroken(false);
    setForm((prev) => ({ ...prev, avatarUrl: "" }));
    if (!isEditing) {
      onSaveProfile({
        ...profile,
        avatarUrl: "",
      });
    }
  };

  const initials =
    (form.fullName || profile?.full_name || "Buyer")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "B";

  const activeAvatarUrl = form.avatarUrl && !avatarBroken ? form.avatarUrl : "";

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 4) {
      nextErrors.fullName = "Enter your full name (at least 4 characters).";
    } else if (
      !/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(form.fullName.trim())
    ) {
      nextErrors.fullName =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    const normalizedEmail = form.email.trim().toLowerCase();

    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      nextErrors.email = "Enter a valid email address.";
    }

    const cleanPhone = form.phone.replace(/[\s-]/g, "").trim();

    if (!cleanPhone) {
      nextErrors.phone = "Enter a valid mobile phone number.";
    } else if (!/^(?:\+?880|0)1[3-9]\d{8}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid mobile number (e.g. 01712345678).";
    }

    if (!form.deliveryCity.trim()) {
      nextErrors.deliveryCity = "Enter your primary delivery city.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setAvatarError("");

    try {
      const success = await onSaveProfile({
        fullName: form.fullName.trim(),
        email: normalizedEmail,
        phone: form.phone.trim(),
        deliveryCity: form.deliveryCity.trim(),
      });

      // Close edit mode only after successful backend update
      if (success === false) return;

      setIsCityDropdownOpen(false);
      setCitySearch("");
      setIsEditing(false);
    } catch (error) {
      console.error("Buyer profile update failed:", error);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-5 text-xs"
      >
        <div className="pb-3.5 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Personal Information
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Account identity details synced across checkout, tracking, and
              delivery hubs
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:border-primary text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* Profile Picture Uploader */}
        <div className="pb-5 border-b border-outline-variant/40 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative group w-20 h-20 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={
                activeAvatarUrl
                  ? "Change profile picture"
                  : "Upload profile picture"
              }
              className="w-20 h-20 rounded-2xl overflow-hidden bg-primary text-on-primary flex items-center justify-center font-bold text-2xl tracking-tight border border-outline-variant/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {activeAvatarUrl ? (
                <img
                  src={activeAvatarUrl}
                  alt={form.fullName || "Buyer profile picture"}
                  onError={() => setAvatarBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
              <span className="absolute inset-0 rounded-2xl bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-xl">
                  photo_camera
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Choose profile photo"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant/80 text-on-surface hover:text-primary hover:border-primary shadow-sm flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">
                photo_camera
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarFileChange}
              className="sr-only"
              aria-label="Upload profile picture file"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <p className="text-sm font-semibold text-on-surface">
                Profile Picture
              </p>
              <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                JPG, PNG, WebP, or GIF · Max 5 MB. Shown in your buyer sidebar
                and account menu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[34px] px-3.5 rounded-lg border border-outline-variant/70 hover:border-primary bg-surface-container-low hover:bg-primary/[0.06] text-[11px] font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">
                  upload
                </span>
                <span>{activeAvatarUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>

              {activeAvatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="min-h-[34px] px-3 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-semibold text-error hover:bg-error/5 transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    delete
                  </span>
                  <span>Remove</span>
                </button>
              )}
            </div>

            {avatarError && (
              <p
                role="alert"
                className="flex items-center gap-1 text-[11px] font-medium text-error"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{avatarError}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block font-medium text-on-surface mb-1.5">
              Full Name <span className="text-error">*</span>
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                person
              </span>
              <input
                type="text"
                value={form.fullName}
                disabled={!isEditing}
                aria-invalid={Boolean(errors.fullName)}
                onChange={(e) => updateField("fullName", e.target.value)}
                className={`w-full h-10 pl-9 pr-3 rounded-xl border focus:outline-none focus:ring-1 ${
                  !isEditing
                    ? "bg-surface-container-low/50 border-outline-variant/40 text-on-surface-variant cursor-default"
                    : errors.fullName
                      ? "bg-error/[0.04] border-error text-on-surface focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 text-on-surface focus:ring-primary"
                }`}
              />
            </div>
            {errors.fullName && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{errors.fullName}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-on-surface mb-1.5">
              Email Address <span className="text-error">*</span>
            </label>

            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                mail
              </span>

              <input
                type="email"
                value={form.email}
                disabled={!isEditing}
                aria-invalid={Boolean(errors.email || emailError)}
                onChange={(e) => updateField("email", e.target.value)}
                className={`w-full h-10 pl-9 pr-3 rounded-xl border focus:outline-none focus:ring-1 ${
                  !isEditing
                    ? "bg-surface-container-low/50 border-outline-variant/40 text-on-surface-variant cursor-default"
                    : errors.email || emailError
                      ? "bg-error/[0.04] border-error text-on-surface focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 text-on-surface focus:ring-primary"
                }`}
              />
            </div>

            {(errors.email || emailError) && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{errors.email || emailError}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-medium text-on-surface mb-1.5">
              Phone Number <span className="text-error">*</span>
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                call
              </span>
              <input
                type="tel"
                value={form.phone}
                disabled={!isEditing}
                aria-invalid={Boolean(errors.phone)}
                onChange={(e) => updateField("phone", e.target.value)}
                className={`w-full h-10 pl-9 pr-3 rounded-xl font-mono tabular-nums border focus:outline-none focus:ring-1 ${
                  !isEditing
                    ? "bg-surface-container-low/50 border-outline-variant/40 text-on-surface-variant cursor-default"
                    : errors.phone
                      ? "bg-error/[0.04] border-error text-on-surface focus:ring-error"
                      : "bg-surface-container-low border-outline-variant/60 text-on-surface focus:ring-primary"
                }`}
              />
            </div>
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

          <div ref={cityDropdownRef} className="relative">
            <label
              htmlFor="buyer-profile-city-trigger"
              className="block font-medium text-on-surface mb-1.5"
            >
              Delivery City <span className="text-error">*</span>
            </label>
            <button
              id="buyer-profile-city-trigger"
              type="button"
              disabled={!isEditing}
              aria-haspopup="listbox"
              aria-expanded={isEditing && isCityDropdownOpen}
              aria-invalid={Boolean(errors.deliveryCity)}
              onClick={() => {
                if (!isEditing) return;
                setIsCityDropdownOpen((prev) => !prev);
                setCitySearch("");
              }}
              className={`w-full h-10 px-3 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors ${
                !isEditing
                  ? "bg-surface-container-low/50 border-outline-variant/40 text-on-surface-variant cursor-default"
                  : errors.deliveryCity
                    ? "bg-error/[0.04] border-error text-on-surface cursor-pointer"
                    : isCityDropdownOpen
                      ? "bg-surface-container-low border-primary ring-1 ring-primary text-on-surface cursor-pointer"
                      : "bg-surface-container-low border-outline-variant/60 hover:border-outline text-on-surface cursor-pointer"
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-outline text-base shrink-0">
                  location_city
                </span>
                <span
                  className={`truncate ${
                    form.deliveryCity.trim()
                      ? isEditing
                        ? "text-on-surface font-medium"
                        : "text-on-surface-variant"
                      : "text-outline"
                  }`}
                >
                  {form.deliveryCity.trim() || "Select delivery city"}
                </span>
              </span>
              {isEditing && (
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">
                  {isCityDropdownOpen ? "expand_less" : "expand_more"}
                </span>
              )}
            </button>

            {isEditing && isCityDropdownOpen && (
              <div
                role="listbox"
                aria-label="Select delivery city"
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
                    const isSelected = form.deliveryCity.trim() === cityOption;
                    return (
                      <button
                        key={cityOption}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          updateField("deliveryCity", cityOption);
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
                          updateField("deliveryCity", citySearch.trim());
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

            {errors.deliveryCity && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
              >
                <span className="material-symbols-outlined text-[14px] shrink-0">
                  error
                </span>
                <span>{errors.deliveryCity}</span>
              </p>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="pt-3 border-t border-outline-variant/40 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </form>

      {/* Account Record Summary */}
      <aside className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4 text-xs">
        <div className="pb-3.5 border-b border-outline-variant/40">
          <h3 className="text-sm font-bold text-on-surface">
            Buyer Account Record
          </h3>
          <p className="text-[11px] text-on-surface-variant mt-0.5">
            Linked profile &amp; delivery defaults
          </p>
        </div>

        <dl className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-on-surface-variant">Account Tier</dt>
            <dd className="font-semibold text-secondary">
              {profile?.tier || "Verified Buyer"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-on-surface-variant">Member Since</dt>
            <dd className="font-medium text-on-surface">
              {formatMonthYear(profile?.account_created_at) || "March 2025"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-on-surface-variant">Delivery Hub</dt>
            <dd className="font-medium text-on-surface">
              {profile?.buyer_addresses[0]?.delivery_city}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-on-surface-variant">Buyer Protection</dt>
            <dd className="font-semibold text-primary">7-Day Inspection</dd>
          </div>
        </dl>

        {onNavigateRoute && (
          <div className="pt-3.5 border-t border-outline-variant/40 flex items-center justify-between gap-2">
            <span className="text-[11px] text-on-surface-variant">
              Need to close account?
            </span>
            <button
              type="button"
              onClick={() => onNavigateRoute("/buyer/security")}
              className="text-[11px] font-semibold text-error hover:underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              Delete Account
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
export default BuyerProfile;
