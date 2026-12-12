import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router";
import axios from "axios";

const Register = ({ initialRole = "merchant" }) => {
  const [role, setRole] = useState(initialRole);

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [sellerType, setSellerType] = useState("Registered Business");
  const [deliveryCity, setDeliveryCity] = useState("Dhaka");
  const [tradeLicense, setTradeLicense] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+880 ");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [category, setCategory] = useState("Electronics & Audio");
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setRole(initialRole);
    setErrors({});
  }, [initialRole]);

  const isMerchant = role === "merchant";

  const passwordChecks = useMemo(() => {
    return [
      { label: "At least 8 characters", met: password.length >= 8 },
      {
        label: "Upper & lowercase",
        met: /[a-z]/.test(password) && /[A-Z]/.test(password),
      },
      { label: "Number or symbol", met: /[\d\W_]/.test(password) },
    ];
  }, [password]);

  const strengthLevel = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        label: "Not set",
        tone: "text-on-surface-variant",
        bar: "bg-outline-variant/40",
      };
    }
    const passed =
      passwordChecks.filter((c) => c.met).length +
      (password.length >= 12 ? 1 : 0);
    if (passed <= 1)
      return { score: 1, label: "Weak", tone: "text-error", bar: "bg-error" };
    if (passed === 2)
      return {
        score: 2,
        label: "Fair",
        tone: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
      };
    if (passed === 3)
      return {
        score: 3,
        label: "Good",
        tone: "text-primary",
        bar: "bg-primary",
      };
    return {
      score: 4,
      label: "Strong",
      tone: "text-emerald-600 dark:text-emerald-400",
      bar: "bg-emerald-500",
    };
  }, [password, passwordChecks]);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Phone
  const normalizePhone = (value) => {
    let phone = value.replace(/\D/g, "");

    if (phone.startsWith("880")) {
      phone = phone.slice(3);
    }

    if (phone.length === 10) {
      phone = "0" + phone;
    }

    return phone;
  };

  const isValidBDPhone = (p) => /^01[3-9]\d{8}$/.test(p);

  const handleRoleSwitch = (nextRole) => {
    if (isSubmitting || nextRole === role) return;

    setRole(nextRole);
    setErrors({});
    setSuccess(false);
  };

  // Validation
  const validationCheck = () => {
    const nextErrors = {};

    // Full name validation
    const trimmedName = name.trim();
    if (trimmedName.length < 4) {
      nextErrors.name = "Enter your full name (at least 4 characters).";
    } else if (
      !/^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(trimmedName)
    ) {
      nextErrors.name =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Email validation
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    // Phone validation
    if (!isValidBDPhone(normalizePhone(phone))) {
      nextErrors.phone = "Enter a valid Bangladesh mobile number.";
    }

    // Trade license validation (merchant only)
    if (isMerchant) {
      const license = tradeLicense.trim();

      if (!license) {
        nextErrors.tradeLicense =
          "Trade License, NID, or BIN is required for merchant registration.";
      } else if (!/^[A-Za-z0-9]{5,30}$/.test(license)) {
        nextErrors.tradeLicense =
          "Enter 5 to 30 letters or numbers only (no spaces or symbols).";
      }
    }

    // Password validation
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters long.";
    } else if (!/[A-Z]/.test(password)) {
      nextErrors.password =
        "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      nextErrors.password =
        "Password must contain at least one lowercase letter.";
    } else if (!/[\d\W_]/.test(password)) {
      nextErrors.password =
        "Password must contain at least one number or symbol.";
    }

    // Delivery city validation (Buyer only)
    if (!isMerchant) {
      if (!deliveryCity.trim() || deliveryCity.trim().length < 3) {
        nextErrors.deliveryCity =
          "Delivery city must be at least 3 characters long.";
      }
    }

    // Agreement validation
    if (!agreed) {
      nextErrors.agreed =
        "Accept the platform terms and inspection rules to continue.";
    }

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setErrors({});

    const validationResult = validationCheck();

    if (Object.keys(validationResult).length > 0) {
      setErrors(validationResult);
      return;
    }

    const commonData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: normalizePhone(phone),
      password,
      agreed,
    };

    try {
      setIsSubmitting(true);

      let response;

      if (isMerchant) {
        response = await axios.post("/api/auth/register/merchant", {
          ...commonData,
          accountType: sellerType,
          category,
          tradeLicense: tradeLicense.trim(),
        });
      } else {
        response = await axios.post("/api/auth/register/customer", {
          ...commonData,
          deliveryCity: deliveryCity.trim(),
        });
      }

      if (!response.data.success) {
        setErrors({
          submit: response.data.message || "Registration failed.",
        });
        return;
      }

      // Save authentication data if the API returns them.
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }

      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }

      setSuccess(true);
    } catch (error) {
      console.error("Registration error:", error);

      const serverErrors = error.response?.data?.errors;

      if (Array.isArray(serverErrors)) {
        const mappedErrors = {};

        serverErrors.forEach((item) => {
          mappedErrors[item.field] = item.message;
        });

        setErrors(mappedErrors);
      } else if (error.response?.status === 409) {
        setErrors({
          email: error.response.data.message,
        });
      } else {
        setErrors({
          submit:
            error.response?.data?.message ||
            "Registration failed. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex-1 flex items-center justify-center py-6 sm:py-10 px-gutter">
      <div className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-8 shadow-sm">
        {/* Header & Role Segmented Switcher */}
        <div className="space-y-5 pb-6 border-b border-outline-variant/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">
                  {isMerchant ? "storefront" : "person_add"}
                </span>
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight text-balance font-[family-name:var(--font-headline-lg)]">
                  {isMerchant
                    ? "Merchant & Maker Registration"
                    : "Create Buyer Account"}
                </h1>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {isMerchant
                    ? "Register your seller account · Verified within 48 hours"
                    : "Shop verified independent studios · Instant account access"}
                </p>
              </div>
            </div>

            <span className="text-[11px] font-mono tabular-nums text-on-surface-variant shrink-0">
              {isMerchant ? "Step 1 of 2" : "Express Setup"}
            </span>
          </div>

          {/* Account Role Segmented Control */}
          <div
            role="tablist"
            aria-label="Select account registration type"
            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isMerchant}
              onClick={() => handleRoleSwitch("merchant")}
              className={`py-2.5 px-3 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                isMerchant
                  ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface font-medium"
              }`}
            >
              <span className="material-symbols-outlined text-base text-secondary">
                storefront
              </span>
              <span>Store Merchant & Maker</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={!isMerchant}
              onClick={() => handleRoleSwitch("buyer")}
              className={`py-2.5 px-3 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                !isMerchant
                  ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface font-medium"
              }`}
            >
              <span className="material-symbols-outlined text-base text-primary">
                shopping_bag
              </span>
              <span>Buyer & Collector</span>
            </button>
          </div>
        </div>

        {success ? (
          <div className="py-10 space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">
                verified
              </span>
            </div>

            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-bold text-on-surface">
                {isMerchant
                  ? "Merchant Account Application Submitted"
                  : "Welcome to NexusMarket"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isMerchant
                  ? "Your merchant application is now pending verification. Once approved, you can create your storefront profile and publish products."
                  : "Your buyer profile is active. Redirecting you to the marketplace..."}
              </p>
            </div>

            {isMerchant && (
              <div className="max-w-md mx-auto text-left bg-surface-container-low border border-outline-variant/50 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Applicant</span>
                  <span className="font-semibold text-on-surface truncate">
                    {name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Account Type</span>
                  <span className="font-medium text-on-surface">
                    {sellerType}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Category</span>
                  <span className="font-medium text-on-surface">
                    {category}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Email</span>
                  <span className="font-mono text-on-surface truncate">
                    {email}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    isMerchant ? "/merchant/application-status" : "/buyer",
                    { replace: true },
                  )
                }
                className="px-5 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {isMerchant
                    ? "Open Merchant Workspace"
                    : "Open Buyer Account"}
                </span>
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="pt-6 space-y-5 text-xs"
          >
            {/* Group 1: Identity & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block font-medium text-on-surface mb-1.5">
                  Your Full Name <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                    person
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    aria-invalid={Boolean(errors.name)}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError("name");
                    }}
                    placeholder="e.g. Tanvir Ahmed"
                    className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border ${
                      errors.name
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                </div>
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

              {isMerchant ? (
                <div>
                  <label className="block font-medium text-on-surface mb-1.5">
                    Seller Account Type
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      business_center
                    </span>
                    <select
                      key="merchant-seller-type"
                      value={sellerType}
                      onChange={(e) => setSellerType(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="Registered Business">
                        Registered Business / SME
                      </option>
                      <option value="Individual Maker">
                        Individual Seller / Maker
                      </option>
                      <option value="Official Brand">
                        Official Brand / Manufacturer
                      </option>
                      <option value="Authorized Distributor">
                        Authorized Distributor
                      </option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-medium text-on-surface mb-1.5">
                    Delivery City
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      location_on
                    </span>
                    <input
                      key="buyer-delivery-city"
                      type="text"
                      aria-invalid={Boolean(errors.deliveryCity)}
                      required
                      value={deliveryCity}
                      onChange={(e) => {
                        setDeliveryCity(e.target.value);
                        clearError("deliveryCity");
                      }}
                      placeholder="e.g. Dhaka"
                      className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border ${
                        errors.deliveryCity
                          ? "bg-error/[0.04] border-error focus:ring-error"
                          : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                      }`}
                    />
                  </div>
                  {errors.deliveryCity && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        error
                      </span>
                      <span>{errors.deliveryCity}</span>
                    </p>
                  )}
                </div>
              )}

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
                    required
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError("email");
                    }}
                    placeholder="tanvir@example.com"
                    className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border ${
                      errors.email
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                </div>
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
                <label className="block font-medium text-on-surface mb-1.5">
                  Mobile Phone (OTP Verification){" "}
                  <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                    call
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError("phone");
                    }}
                    placeholder="+880 1712 000000"
                    className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface font-mono tabular-nums focus:outline-none focus:ring-1 border ${
                      errors.phone
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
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
            </div>

            {/* Group 2: Business Classification & Compliance (Merchant only) */}
            {isMerchant && (
              <div className="pt-4 border-t border-outline-variant/40 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block font-medium text-on-surface mb-1.5">
                    Primary Product Category
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      category
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option>Electronics & Audio</option>
                      <option>Mechanical Keyboards & Tech Gear</option>
                      <option>Curated Apparel & Leather Goods</option>
                      <option>Smart Home & IoT</option>
                      <option>Photography & Optics</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block font-medium text-on-surface">
                      Trade License / NID / BIN{" "}
                      <span className="text-error">*</span>
                    </label>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      badge
                    </span>
                    <input
                      key="merchant-trade-license"
                      aria-invalid={Boolean(errors.tradeLicense)}
                      type="text"
                      value={tradeLicense}
                      onChange={(e) => setTradeLicense(e.target.value)}
                      placeholder="e.g. TRAD/DNCC/01928"
                      className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border ${
                        errors.tradeLicense
                          ? "bg-error/[0.04] border-error focus:ring-error"
                          : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                      }`}
                    />
                  </div>
                  {errors.tradeLicense && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        error
                      </span>
                      <span>{errors.tradeLicense}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Group 3: Password & Strength Meter */}
            <div className="pt-4 border-t border-outline-variant/40 space-y-3">
              <div>
                <label className="block font-medium text-on-surface mb-1.5">
                  Create Password <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                    lock
                  </span>
                  <input
                    id="signUpPasswordInput"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    aria-invalid={Boolean(errors.password)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearError("password");
                    }}
                    placeholder="At least 8 characters with numbers"
                    className={`w-full h-10 pl-9 pr-11 rounded-xl text-on-surface font-mono text-xs focus:outline-none focus:ring-1 border ${
                      errors.password
                        ? "bg-error/[0.04] border-error focus:ring-error"
                        : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
                    }`}
                  />
                  <button
                    id="toggleSignUpPasswordBtn"
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high/60 rounded-lg transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-lg select-none">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
                {errors.password && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Live Password Strength Indicator */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-on-surface-variant font-medium">
                    Password strength
                  </span>
                  <span className={`font-semibold ${strengthLevel.tone}`}>
                    {strengthLevel.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strengthLevel.score >= step
                          ? strengthLevel.bar
                          : "bg-surface-container-low border border-outline-variant/40"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                  {passwordChecks.map((check) => (
                    <div
                      key={check.label}
                      className={`flex items-center gap-1 text-[11px] ${
                        check.met
                          ? "text-emerald-600 dark:text-emerald-400 font-medium"
                          : "text-on-surface-variant"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        {check.met ? "check_circle" : "radio_button_unchecked"}
                      </span>
                      <span>{check.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Agreement & Submit */}
            <div className="pt-2 space-y-4">
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={agreed}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      clearError("agreed");
                    }}
                    className="mt-0.5 w-4 h-4 rounded text-primary border-outline-variant accent-primary cursor-pointer"
                  />
                  <span className="text-[11px] text-on-surface-variant leading-relaxed">
                    I agree to NexusMarket's Merchant & Buyer Code of Conduct,
                    Terms of Service, and 7-Day Doorstep Inspection Rules.
                  </span>
                </label>
                {errors.agreed && (
                  <p
                    role="alert"
                    className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                  >
                    <span className="material-symbols-outlined text-[14px] shrink-0">
                      error
                    </span>
                    <span>{errors.agreed}</span>
                  </p>
                )}
              </div>

              {errors.submit && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-error/30 bg-error/[0.04] text-error text-xs"
                >
                  {errors.submit}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 sm:px-5 bg-primary hover:bg-primary-container disabled:opacity-70 text-on-primary rounded-xl font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 text-center sm:whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined text-sm animate-spin">
                      refresh
                    </span>
                    <span>Provisioning Account...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">
                      verified_user
                    </span>
                    <span>
                      {isMerchant
                        ? "Create Merchant Account & Apply"
                        : "Create Buyer Account & Start Exploring"}
                    </span>
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/40 text-[11px] text-on-surface-variant">
                <span>256-bit TLS encryption · Free application</span>
                <div>
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/login", {
                        state: { role },
                      })
                    }
                    className="text-primary font-semibold hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Sign In to Existing Account
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;
