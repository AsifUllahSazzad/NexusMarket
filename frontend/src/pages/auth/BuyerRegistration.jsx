import { useState, useRef } from "react";
import {
  normalizeBdDigits,
  formatBdPhoneDisplay,
  PasswordStrengthMeter,
} from "./RegistrationShared";
import axios from "axios";

const BuyerRegistration = ({ onNavigate = () => {} }) => {
  const [fullName, setFullName] = useState("Saheda Khan");
  const [email, setEmail] = useState("asifshanto@gmail.com");
  const [bdMobile, setBdMobile] = useState("01620913413");
  const [deliveryCity, setDeliveryCity] = useState("Dhaka");
  const [streetAddress, setStreetAddress] = useState("");
  const [password, setPassword] = useState("Sazzad123");
  const [confirmPassword, setConfirmPassword] = useState("Sazzad123");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const [emailStatus, setEmailStatus] = useState("idle");
  // idle | checking | available | taken | error

  const [emailMessage, setEmailMessage] = useState("");
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);

  // Track which email has been checked
  const [checkedEmail, setCheckedEmail] = useState("");

  // Prevent outdated API responses
  const emailRequestRef = useRef(0);

  //   Check Email is exists or not
  const checkEmailAvailability = async (value) => {
    const normalizedEmail = value.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
      setEmailStatus("idle");
      setEmailMessage("");
      setCheckedEmail("");
      setIsCheckingEmail(false);

      return false;
    }

    // Skip checking if already verified
    if (checkedEmail === normalizedEmail && emailStatus === "available") {
      return true;
    }

    const requestId = ++emailRequestRef.current;

    try {
      setIsCheckingEmail(true);
      setEmailStatus("checking");
      setEmailMessage("");

      // API request and 20-second loading duration run together
      const [requestResult] = await Promise.allSettled([
        axios.get("http://localhost:3000/api/auth/check-email", {
          params: {
            email: normalizedEmail,
          },
        }),

        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);

      // Ignore outdated requests
      if (requestId !== emailRequestRef.current) {
        return false;
      }

      if (requestResult.status === "rejected") {
        throw requestResult.reason;
      }

      const response = requestResult.value;

      if (!response.data.success) {
        setEmailStatus("error");
        setEmailMessage(response.data.message || "Unable to verify email.");
        return false;
      }

      if (response.data.available) {
        setEmailStatus("available");
        setEmailMessage("Email is available.");
        setCheckedEmail(normalizedEmail);

        clearError("email");

        return true;
      }

      setEmailStatus("taken");
      setEmailMessage("This email is already registered.");
      setCheckedEmail(normalizedEmail);

      return false;
    } catch (error) {
      console.error("Email Availability Error:", error);

      if (requestId !== emailRequestRef.current) {
        return false;
      }

      setEmailStatus("error");
      setEmailMessage(
        error.response?.data?.message ||
          "Unable to verify email. Please try again.",
      );

      return false;
    } finally {
      if (requestId === emailRequestRef.current) {
        setIsCheckingEmail(false);
      }
    }
  };

  const formattedPhone = formatBdPhoneDisplay(bdMobile);

  //   Validation
  const validateBuyerForm = () => {
    const nextErrors = {};

    // Name Validation
    if (!fullName.trim() || fullName.trim().length < 4) {
      nextErrors.fullName = "Enter your full name (at least 4 characters).";
    } else if (!/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(fullName.trim())) {
      nextErrors.fullName =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Email Validation
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    // Phone Validation
    if (!/^01[3-9]\d{8}$/.test(bdMobile)) {
      nextErrors.bdMobile =
        "Enter a valid 10-digit Bangladesh mobile number after +880 (e.g. 1712345678).";
    }

    // Delivery City Validation
    if (!deliveryCity.trim()) {
      nextErrors.deliveryCity = "Select your delivery city.";
    }

    // Password Validation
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

    // Confirm Password Validation
    if (!confirmPassword || confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    // Terms Validation
    if (!agreed) {
      nextErrors.agreed =
        "Accept the Buyer Terms & 7-Day Doorstep Inspection Rules to continue.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // Handle Buyer Registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (isSubmitting || isCheckingEmail) return;

    // Step 1: Validate Buyer Form
    const isFormValid = validateBuyerForm();

    if (!isFormValid) return;

    const normalizedEmail = email.trim().toLowerCase();

    try {
      // Step 2: Check Email Availability
      const isEmailAvailable = await checkEmailAvailability(normalizedEmail);

      if (!isEmailAvailable) return;

      // Step 3: Submit Buyer Registration
      setIsSubmitting(true);

      const response = await axios.post(
        "http://localhost:3000/api/auth/register/buyer",
        {
          fullName: fullName.trim(),
          email: normalizedEmail,
          phone: formattedPhone,
          password,
          confirmPassword,
          deliveryCity: deliveryCity.trim(),
          streetAddress: streetAddress.trim(),
          agreed,
        },
      );

      // Step 4: Extract JWT and User Information
      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error(
          "Registration succeeded, but authentication data is missing.",
        );
      }

      // Step 5: Save Authentication Information
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      console.log("Buyer Registration Success:", response.data);

      // Step 6: Registration Success
      setSuccess(true);

      // Step 7: Navigate to Buyer Dashboard
      setTimeout(() => {
        onNavigate("buyer");
      }, 1500);
    } catch (error) {
      console.error("Buyer Registration Error:", error);

      const apiErrors = error.response?.data?.errors;

      const message =
        (Array.isArray(apiErrors) ? apiErrors[0] : apiErrors) ||
        error.response?.data?.message ||
        error.message ||
        "Buyer registration failed. Please try again.";

      setErrors({
        submit: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const buyerPerks = [
    {
      num: "01",
      icon: "local_shipping",
      title: "Real-Time Parcel & Hub Tracking",
      detail:
        "Follow every order from maker dispatch to doorstep courier handoff across Bangladesh.",
    },
    {
      num: "02",
      icon: "account_balance_wallet",
      title: "Faster bKash, Nagad & Card Checkout",
      detail:
        "Save encrypted delivery addresses and tokenized payment methods for one-tap reorders.",
    },
    {
      num: "03",
      icon: "verified_user",
      title: "7-Day Doorstep Inspection Warranty",
      detail:
        "Full buyer protection with direct dispute support and instant refund escalation.",
    },
  ];

  return (
    <div className="w-full flex-1 flex items-center justify-center py-6 sm:py-10 px-gutter">
      <div className="w-full max-w-[1160px] bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
        {/* Left Editorial Brand & Perks Rail (below form on mobile so form stays above fold) */}
        <aside className="order-2 lg:order-1 lg:col-span-5 bg-surface-container-low/70 border-t lg:border-t-0 lg:border-r border-outline-variant/50 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-semibold text-primary">
                  NexusMarket Buyer
                </span>
                <span aria-hidden="true">·</span>
                <span>Instant Activation</span>
                <span aria-hidden="true">·</span>
                <span>Free Account</span>
              </div>

              <h2 className="font-[family-name:var(--font-headline-lg)] text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight leading-tight text-balance">
                Shop curated gear with protected local delivery
              </h2>

              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Create your buyer profile once to sync your wishlist, manage
                Bangladesh delivery addresses, and track orders in real time.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-outline-variant/40">
              {buyerPerks.map((perk) => (
                <div key={perk.num} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-lg">
                      {perk.icon}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono tabular-nums font-semibold text-primary">
                        {perk.num}
                      </span>
                      <p className="text-xs font-bold text-on-surface">
                        {perk.title}
                      </p>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {perk.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-outline-variant/40 space-y-3">
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-on-surface">
                  Selling your own products?
                </p>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Dedicated KYC merchant onboarding
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("merchant-signup")}
                className="min-h-[38px] px-3.5 py-2 rounded-xl border border-secondary/40 bg-secondary/[0.08] hover:bg-secondary/15 text-secondary text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Merchant Sign Up
              </button>
            </div>
          </div>
        </aside>

        {/* Right Interactive Buyer Form Column */}
        <div className="order-1 lg:order-2 lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-outline-variant/40">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-primary/12 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">
                  shopping_bag
                </span>
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight font-[family-name:var(--font-headline-lg)]">
                  Buyer Registration
                </h1>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Personal shopping account &amp; delivery setup
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("signin", { role: "buyer" })}
              className="text-xs font-semibold text-primary hover:underline self-start sm:self-center whitespace-nowrap shrink-0 cursor-pointer"
            >
              Have an account? Sign In
            </button>
          </div>

          {success ? (
            <div className="py-12 space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-3xl">
                  verified
                </span>
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-xl font-bold text-on-surface">
                  Welcome to NexusMarket
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  Your Buyer Account is active. Redirecting you to your buyer
                  portal...
                </p>
              </div>

              <div className="max-w-md mx-auto text-left bg-surface-container-low border border-outline-variant/50 rounded-2xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Buyer Name</span>
                  <span className="font-semibold text-on-surface truncate">
                    {fullName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Email</span>
                  <span className="font-mono text-on-surface truncate">
                    {email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Mobile (+880)</span>
                  <span className="font-mono tabular-nums text-on-surface">
                    {formattedPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Delivery City</span>
                  <span className="font-medium text-on-surface">
                    {deliveryCity}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate("buyer")}
                  className="min-h-[44px] px-6 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Buyer Account</span>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block font-semibold text-on-surface mb-1.5">
                    Full Name <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      person
                    </span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      aria-invalid={Boolean(errors.fullName)}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearError("fullName");
                      }}
                      placeholder="e.g. Nadia Rahman"
                      className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border transition-colors ${
                        errors.fullName
                          ? "bg-error/[0.04] border-error focus:ring-error"
                          : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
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
                  <label className="block font-semibold text-on-surface mb-1.5">
                    Delivery City <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      location_on
                    </span>
                    <select
                      value={deliveryCity}
                      onChange={(e) => {
                        setDeliveryCity(e.target.value);
                        clearError("deliveryCity");
                      }}
                      className="w-full h-11 pl-9 pr-3 bg-surface-container-low/70 border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="Dhaka">Dhaka</option>
                      <option value="Chattogram">Chattogram</option>
                      <option value="Sylhet">Sylhet</option>
                      <option value="Rajshahi">Rajshahi</option>
                      <option value="Khulna">Khulna</option>
                      <option value="Barishal">Barishal</option>
                      <option value="Rangpur">Rangpur</option>
                      <option value="Mymensingh">Mymensingh</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-on-surface mb-1.5">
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
                      aria-invalid={
                        Boolean(errors.email) || emailStatus === "taken"
                      }
                      onChange={(e) => {
                        const value = e.target.value;

                        setEmail(value);

                        // Invalidate previous API requests
                        emailRequestRef.current++;

                        setEmailStatus("idle");
                        setEmailMessage("");
                        setCheckedEmail("");
                        setIsCheckingEmail(false);

                        clearError("email");
                      }}
                      placeholder="nadia@example.com"
                      className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border transition-colors ${
                        errors.email || emailStatus === "taken"
                          ? "bg-error/[0.04] border-error focus:ring-error"
                          : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                      }`}
                    />
                  </div>
                  {emailStatus === "checking" && (
                    <p className="mt-1.5 text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm animate-spin">
                        progress_activity
                      </span>
                      Checking email availability...
                    </p>
                  )}

                  {emailStatus === "available" && (
                    <p className="mt-1.5 text-[11px] text-emerald-600 flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">
                        check_circle
                      </span>
                      Email is available.
                    </p>
                  )}

                  {(emailStatus === "taken" || emailStatus === "error") && (
                    <p className="mt-1.5 text-[11px] text-error flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">
                        error
                      </span>
                      {emailMessage}
                    </p>
                  )}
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
                  <label className="block font-semibold text-on-surface mb-1.5">
                    Mobile Number (Bangladesh +880){" "}
                    <span className="text-error">*</span>
                  </label>
                  <div
                    className={`flex items-stretch h-11 rounded-xl border overflow-hidden focus-within:ring-1 transition-colors ${
                      errors.bdMobile
                        ? "bg-error/[0.04] border-error focus-within:ring-error"
                        : "bg-surface-container-low/70 border-outline-variant/60 focus-within:border-primary focus-within:ring-primary"
                    }`}
                  >
                    <span className="px-3 flex items-center gap-1.5 bg-surface-container border-r border-outline-variant/50 text-on-surface font-mono tabular-nums font-semibold shrink-0">
                      <span>BD</span>
                      <span>+880</span>
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={bdMobile}
                      aria-invalid={Boolean(errors.bdMobile)}
                      onChange={(e) => {
                        setBdMobile(normalizeBdDigits(e.target.value));
                        clearError("bdMobile");
                      }}
                      placeholder="1712345678"
                      className="w-full h-full px-3 bg-transparent text-on-surface font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                  {errors.bdMobile && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                    >
                      <span className="material-symbols-outlined text-[14px] shrink-0">
                        error
                      </span>
                      <span>{errors.bdMobile}</span>
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block font-semibold text-on-surface">
                      Default Delivery Area / Street
                    </label>
                    <span className="text-[11px] text-on-surface-variant">
                      Optional
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      home_pin
                    </span>
                    <input
                      type="text"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="e.g. House 24, Road 11, Banani"
                      className="w-full h-11 pl-9 pr-3 bg-surface-container-low/70 border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/40 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <label className="block font-semibold text-on-surface mb-1.5">
                      Password <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        lock
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        aria-invalid={Boolean(errors.password)}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          clearError("password");
                          clearError("confirmPassword");
                        }}
                        placeholder="At least 8 characters"
                        className={`w-full h-11 pl-9 pr-11 rounded-xl text-on-surface font-mono text-xs focus:outline-none focus:ring-1 border ${
                          errors.password
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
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

                  <div>
                    <label className="block font-semibold text-on-surface mb-1.5">
                      Confirm Password <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        lock_reset
                      </span>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        aria-invalid={Boolean(errors.confirmPassword)}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          clearError("confirmPassword");
                        }}
                        placeholder="Re-enter password"
                        className={`w-full h-11 pl-9 pr-11 rounded-xl text-on-surface font-mono text-xs focus:outline-none focus:ring-1 border ${
                          errors.confirmPassword
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="absolute right-1 w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high/60 rounded-lg transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-lg select-none">
                          {showConfirmPassword
                            ? "visibility_off"
                            : "visibility"}
                        </span>
                      </button>
                    </div>
                    {errors.confirmPassword ? (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                      >
                        <span className="material-symbols-outlined text-[14px] shrink-0">
                          error
                        </span>
                        <span>{errors.confirmPassword}</span>
                      </p>
                    ) : confirmPassword && confirmPassword === password ? (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="material-symbols-outlined text-[14px] shrink-0">
                          check_circle
                        </span>
                        <span>Passwords match</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                <PasswordStrengthMeter password={password} />
              </div>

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
                      I agree to NexusMarket&apos;s Buyer Terms of Service,
                      Privacy Policy, and 7-Day Doorstep Inspection Rules.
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

                <button
                  type="submit"
                  disabled={isSubmitting || isCheckingEmail}
                  className="w-full min-h-[46px] py-3 px-5 bg-primary hover:bg-primary-container disabled:opacity-70  text-on-primary rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shadow-xs  disabled:cursor-not-allowed ..."
                >
                  {isCheckingEmail ? (
                    <>
                      <span className="material-symbols-outlined animate-spin">
                        progress_activity
                      </span>
                      <span>Checking Email...</span>
                    </>
                  ) : isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin">
                        refresh
                      </span>
                      <span>Creating Buyer Account...</span>
                    </>
                  ) : (
                    <span>Create Buyer Account &amp; Start Exploring</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
export default BuyerRegistration;
