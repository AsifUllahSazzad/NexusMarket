import { useState, useEffect, useRef } from "react";
import {
  normalizeBdDigits,
  formatBdPhoneDisplay,
  PasswordStrengthMeter,
  DocumentUploadField,
} from "../auth/RegistrationShared";
import axios from "axios";
import { useNavigate } from "react-router";

const SELLER_TYPES = {
  "Retailer / Reseller": "Retailer / Reseller",
  Wholesaler: "Wholesaler",
  Manufacturer: "Manufacturer",
  "Brand Owner": "Brand Owner",
  "Authorized Distributor / Dealer": "Authorized Distributor / Dealer",
  Importer: "Importer",
  Other: "Other",
};

const MerchantRegistration = () => {
  const [merchantStep, setMerchantStep] = useState(1);

  // Step 1 – Account Information
  const [fullLegalName, setFullLegalName] = useState("Asif");
  const [email, setEmail] = useState("asif@gmail.com");
  const [bdLocalMobile, setBdLocalMobile] = useState("1620913413");
  const [password, setPassword] = useState("Sazzad123");
  const [confirmPassword, setConfirmPassword] = useState("Sazzad123");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Step 2 – Identity Verification & Business Documents
  const [nidNumber, setNidNumber] = useState("1234567891");
  const [nidFrontFile, setNidFrontFile] = useState(null);
  const [nidBackFile, setNidBackFile] = useState(null);
  const [ownerPhotoFile, setOwnerPhotoFile] = useState(null);
  const [sellerType, setSellerType] = useState("");

  const [tradeLicenseNumber, setTradeLicenseNumber] = useState("1234567890");
  const [tradeLicenseFile, setTradeLicenseFile] = useState(null);

  // Step 3 – Final Submission
  const [infoVerified, setInfoVerified] = useState(false);
  const [sellerAgreementAccepted, setSellerAgreementAccepted] = useState(false);

  // Error Handling & Submission State
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Check Email Availability
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailAvailability, setEmailAvailability] = useState(null);

  const previewUrlsRef = useRef([]);

  const navigate = useNavigate();

  useEffect(() => {
    const urlsRef = previewUrlsRef;
    return () => {
      urlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore cleanup errors
        }
      });
    };
  }, []);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const formattedBdPhone = formatBdPhoneDisplay(bdLocalMobile);

  const attachFile = (
    file,
    currentFile,
    setter,
    errorKey,
    allowPdf = false,
  ) => {
    if (!file) return;
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrors((prev) => ({
        ...prev,
        [errorKey]: "File must be smaller than 10 MB.",
      }));
      return;
    }

    const isImage = file.type.startsWith("image/");
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isImage && !(allowPdf && isPdf)) {
      setErrors((prev) => ({
        ...prev,
        [errorKey]: allowPdf
          ? "Accepted formats: PDF, JPG, or PNG."
          : "Accepted formats: JPG or PNG image.",
      }));
      return;
    }

    if (currentFile?.previewUrl) {
      URL.revokeObjectURL(currentFile.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.push(previewUrl);

    setter({
      file: file,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl: previewUrl,
    });
    clearError(errorKey);
  };

  const removeFile = (currentFile, setter, errorKey) => {
    if (currentFile?.previewUrl) {
      URL.revokeObjectURL(currentFile.previewUrl);
    }
    setter(null);
    clearError(errorKey);
  };

  // Validation Account Step-1
  const validateAccountStep = () => {
    const nextErrors = {};

    // Name
    const trimmedName = fullLegalName.trim();
    if (trimmedName.length < 4) {
      nextErrors.fullLegalName =
        "Enter your full name (at least 4 characters).";
    } else if (!/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(trimmedName)) {
      nextErrors.fullLegalName =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    // Phone
    if (!/[\d]|[^\p{L}\p{N}\s]/u.test(bdLocalMobile)) {
      nextErrors.bdLocalMobile =
        "Enter a valid 10-digit Bangladesh mobile number after +880 (e.g. 1712345678).";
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
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Validation Identity Step-2
  const validateIdentityAndBusinessStep = () => {
    const nextErrors = {};

    // Nid Number
    const cleanNid = nidNumber.replace(/[\s-]/g, "");
    if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(cleanNid)) {
      nextErrors.nidNumber =
        "Enter a 10, 13, or 17-digit NID number using English digits (0-9).";
    }

    // Nid Front Pic
    if (!nidFrontFile) {
      nextErrors.nidFrontFile = "Upload the front side of your NID card.";
    }

    // Nid Back Pic
    if (!nidBackFile) {
      nextErrors.nidBackFile = "Upload the back side of your NID card.";
    }

    // Profile Photo
    if (!ownerPhotoFile) {
      nextErrors.ownerPhotoFile =
        "Upload or capture the owner's live/profile photograph.";
    }

    // Trade License Number
    if (!/^(?=.*\d)[A-Za-z0-9/-]{5,32}$/.test(tradeLicenseNumber.trim())) {
      nextErrors.tradeLicenseNumber =
        "Enter a valid Trade License number (e.g. TRAD/DNCC/01928).";
    }

    // Trade License File
    if (!tradeLicenseFile) {
      nextErrors.tradeLicenseFile =
        "Upload your Trade License document (PDF, JPG, or PNG).";
    }

    // Seller Account Type
    if (!Object.hasOwn(SELLER_TYPES, sellerType)) {
      nextErrors.sellerType = "Select your seller account type.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Check Email and Nid Availability
  const checkEmailAvailability = async () => {
    try {
      setIsCheckingEmail(true);

      const response = await axios.get(
        "http://localhost:3000/api/auth/check-email",
        {
          params: { email: email.trim().toLowerCase() },
        },
      );

      if (response.data.available === false) {
        setErrors((prev) => ({
          ...prev,
          email: "This email is already registered.",
        }));
        return false;
      }

      clearError("email");
      return true;
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email: "Unable to verify email. Please try again.",
      }));
      return false;
    } finally {
      setIsCheckingEmail(false);
    }
  };

  const handleAdvanceStep = async () => {
    if (merchantStep === 1) {
      if (!validateAccountStep()) return;

      setIsCheckingEmail(true);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const isAvailable = await checkEmailAvailability();

      if (!isAvailable) return;

      setMerchantStep(2);
    }

    if (merchantStep === 2) {
      if (validateIdentityAndBusinessStep()) {
        setMerchantStep(3);
      }
    }
  };

  const handleStepTabClick = (targetStep) => {
    if (targetStep === merchantStep) return;
    if (targetStep < merchantStep) {
      setErrors({});
      setMerchantStep(targetStep);
      return;
    }
    if (merchantStep === 1 && targetStep >= 2) {
      handleAdvanceStep();
      return;
    }
    if (merchantStep === 2 && targetStep === 3) {
      if (validateIdentityAndBusinessStep()) setMerchantStep(3);
    }
  };

  // Submit Data
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (merchantStep < 3) {
      handleAdvanceStep();
      return;
    }

    const nextErrors = {};

    if (!infoVerified) {
      nextErrors.infoVerified =
        "Please verify that all submitted personal, NID, and business details are accurate.";
    }

    if (!sellerAgreementAccepted) {
      nextErrors.sellerAgreementAccepted =
        "You must accept the NexusMarket Seller Agreement before submitting.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;
    try {
      setIsSubmitting(true);

      // Create FormData
      const formData = new FormData();

      // Account information
      formData.append("fullLegalName", fullLegalName.trim());
      formData.append("email", email.trim().toLowerCase());
      formData.append("phone", formattedBdPhone);
      formData.append("password", password);
      formData.append("confirmPassword", confirmPassword);

      // Business information
      formData.append("sellerType", SELLER_TYPES[sellerType]);
      formData.append("tradeLicenseNumber", tradeLicenseNumber.trim());

      // Identity information
      formData.append("nidNumber", nidNumber.replace(/[\s-]/g, ""));

      // User confirmations
      formData.append("infoVerified", String(infoVerified));
      formData.append(
        "sellerAgreementAccepted",
        String(sellerAgreementAccepted),
      );

      // Actual uploaded files
      formData.append("nidFront", nidFrontFile.file);
      formData.append("nidBack", nidBackFile.file);
      formData.append("ownerPhoto", ownerPhotoFile.file);
      formData.append("tradeLicense", tradeLicenseFile.file);

      // Send to Express backend
      const response = await axios.post(
        "http://localhost:3000/api/auth/register/merchant",
        formData,
      );

      console.log("Merchant Registration Response:", response.data);

      // Save token
      const token = response.data.token;

      if (!token) {
        throw new Error("Registration successful, but no token was returned.");
      }

      localStorage.setItem("token", token);

      // Save user information if needed
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // Success
      setSuccess(true);

      setTimeout(() => {
        navigate("/merchant/application-status");
      }, 2000);
    } catch (error) {
      console.error(
        "Merchant Registration Error:",
        error.response?.data || error.response?.data?.errors,
      );

      setErrors({
        submit:
          error.response?.data?.message ||
          error.response?.data?.errors ||
          "Merchant registration failed. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepsMeta = [
    {
      step: 1,
      num: "01",
      title: "Account Information",
      subtitle: "Legal name, +880 phone & password",
    },
    {
      step: 2,
      num: "02",
      title: "Identity & Business Docs",
      subtitle: "NID scans, live photo & Trade License",
    },
    {
      step: 3,
      num: "03",
      title: "Final Submission",
      subtitle: "Review info & accept Seller Agreement",
    },
  ];

  return (
    <div className="w-full flex-1 flex items-center justify-center py-6 sm:py-10 px-gutter">
      <div className="w-full max-w-[1220px] bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
        {/* Left Seller Onboarding Rail (desktop sidebar / mobile summary footer) */}
        <aside className="order-2 lg:order-1 lg:col-span-4 bg-surface-container-low/70 border-t lg:border-t-0 lg:border-r border-outline-variant/50 p-5 sm:p-8 flex flex-col justify-between gap-7">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-semibold text-secondary">
                  NexusMarket Seller
                </span>
                <span aria-hidden="true">·</span>
                <span>KYC Onboarding</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">48h SLA</span>
              </div>

              <h2 className="font-[family-name:var(--font-headline-lg)] text-2xl font-extrabold text-on-surface tracking-tight leading-tight text-balance">
                Build a trusted commercial store on NexusMarket
              </h2>

              <p className="text-xs text-on-surface-variant leading-relaxed">
                Complete identity and trade license verification once to unlock
                product publishing, nationwide courier pickup, and automated
                payouts.
              </p>
            </div>

            {/* Desktop Vertical Step Roadmap */}
            {!success && (
              <div className="hidden lg:block pt-4 border-t border-outline-variant/40 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-on-surface-variant font-semibold">
                  Onboarding Checklist
                </p>
                <div className="space-y-2">
                  {stepsMeta.map((item) => {
                    const isActive = merchantStep === item.step;
                    const isDone = merchantStep > item.step;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => handleStepTabClick(item.step)}
                        className={`w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-surface-container-lowest border-secondary/50 shadow-xs"
                            : isDone
                              ? "bg-emerald-500/[0.05] border-emerald-500/30"
                              : "bg-transparent border-outline-variant/40 hover:border-outline-variant"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono tabular-nums font-bold shrink-0 ${
                            isDone
                              ? "bg-emerald-600 text-white"
                              : isActive
                                ? "bg-secondary text-on-secondary"
                                : "bg-surface-container-high text-on-surface-variant"
                          }`}
                        >
                          {isDone ? (
                            <span className="material-symbols-outlined text-sm">
                              check
                            </span>
                          ) : (
                            item.num
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-on-surface leading-tight">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                            {item.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Seller Commercial Perks */}
            <div className="pt-4 border-t border-outline-variant/40 space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-base text-secondary shrink-0 mt-0.5">
                  percent
                </span>
                <div>
                  <p className="font-bold text-on-surface">
                    0% Month-1 Commission
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    30-day fee waiver starts only after your store goes live.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">
                  account_balance_wallet
                </span>
                <div>
                  <p className="font-bold text-on-surface">
                    bKash, Nagad &amp; Bank BEFTN
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    Automated settlement routing verified prior to launch.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-outline-variant/40 space-y-3">
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/50 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-on-surface">
                  Shopping as a customer?
                </p>
                <p className="text-[11px] text-on-surface-variant mt-0.5">
                  Instant buyer account setup
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("buyer-signup")}
                className="min-h-[38px] px-3.5 py-2 rounded-xl border border-primary/40 bg-primary/[0.08] hover:bg-primary/15 text-primary text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Buyer Sign Up
              </button>
            </div>
          </div>
        </aside>

        {/* Right Interactive Merchant Registration Form */}
        <div className="order-1 lg:order-2 lg:col-span-8 p-5 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            {/* Merchant Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-outline-variant/40">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-secondary/12 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-2xl">
                    storefront
                  </span>
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-bold text-on-surface tracking-tight font-[family-name:var(--font-headline-lg)]">
                    Merchant Registration Flow
                  </h1>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Personal setup, NID identity verification &amp; Trade
                    License review
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                <span className="text-[11px] font-mono tabular-nums font-bold text-secondary">
                  Step {merchantStep} of 3
                </span>
                <button
                  type="button"
                  onClick={() => navigate("signin", { role: "merchant" })}
                  className="text-xs font-semibold text-primary hover:underline whitespace-nowrap cursor-pointer"
                >
                  Seller Sign In
                </button>
              </div>
            </div>

            {/* Compact Responsive Stepper Bar (shown on mobile & tablet) */}
            {!success && (
              <div
                className="grid grid-cols-3 gap-2 pt-4 lg:hidden"
                aria-label="Merchant steps"
              >
                {stepsMeta.map((item) => {
                  const isActive = merchantStep === item.step;
                  const isDone = merchantStep > item.step;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => handleStepTabClick(item.step)}
                      className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? "bg-secondary/[0.08] border-secondary/50 text-on-surface"
                          : isDone
                            ? "bg-emerald-500/[0.06] border-emerald-500/35 text-on-surface"
                            : "bg-surface-container-low/50 border-outline-variant/50 text-on-surface-variant"
                      }`}
                    >
                      <span
                        className={`inline-block text-[10px] font-mono tabular-nums font-bold ${
                          isDone
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isActive
                              ? "text-secondary"
                              : "text-outline"
                        }`}
                      >
                        Step {item.num}
                      </span>
                      <p className="text-[11px] font-bold leading-tight truncate mt-0.5">
                        {item.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {success ? (
              <div className="py-12 space-y-5 text-center">
                <div className="w-14 h-14 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl">
                    verified
                  </span>
                </div>

                <div className="space-y-1.5 max-w-md mx-auto">
                  <h2 className="text-xl font-bold text-on-surface">
                    Application Submitted for Admin Review
                  </h2>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    Your Personal Info, NID Verification, and Trade License
                    documents have been queued for Dhaka commercial
                    verification.
                  </p>
                </div>

                <div className="max-w-md mx-auto text-left bg-surface-container-low border border-outline-variant/50 rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-on-surface-variant">
                      Full Legal Name
                    </span>
                    <span className="font-semibold text-on-surface truncate">
                      {fullLegalName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-on-surface-variant">
                      Account Type
                    </span>
                    <span className="font-semibold text-on-surface truncate">
                      {SELLER_TYPES[sellerType] ?? sellerType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-on-surface-variant">
                      Mobile (+880)
                    </span>
                    <span className="font-mono tabular-nums text-on-surface">
                      {formattedBdPhone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-on-surface-variant">NID Number</span>
                    <span className="font-mono tabular-nums text-on-surface">
                      {nidNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-on-surface-variant">
                      Trade License
                    </span>
                    <span className="font-mono text-on-surface">
                      {tradeLicenseNumber}
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigate("merchant-dashboard")}
                    className="min-h-[44px] px-6 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>View Application Status</span>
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
                className="pt-6 space-y-6 text-xs"
              >
                {/* STEP 1 – ACCOUNT INFORMATION */}
                {merchantStep === 1 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-secondary font-semibold">
                          Step 1 – Account Information · Account setup
                        </p>
                        <h2 className="text-base font-bold text-on-surface mt-0.5">
                          Personal &amp; Login Information
                        </h2>
                      </div>
                      <span className="text-[11px] text-on-surface-variant">
                        All fields required
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-on-surface mb-1.5">
                          Full Legal Name <span className="text-error">*</span>
                        </label>
                        <div className="relative flex items-center">
                          <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                            person
                          </span>
                          <input
                            type="text"
                            required
                            value={fullLegalName}
                            aria-invalid={Boolean(errors.fullLegalName)}
                            onChange={(e) => {
                              setFullLegalName(e.target.value);
                              clearError("fullLegalName");
                            }}
                            placeholder="e.g. Tanvir Ahmed (as shown on NID)"
                            className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border transition-colors ${
                              errors.fullLegalName
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          />
                        </div>
                        {errors.fullLegalName && (
                          <p
                            role="alert"
                            className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{errors.fullLegalName}</span>
                          </p>
                        )}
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
                            aria-invalid={Boolean(errors.email)}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setEmailAvailability(null);
                              setIsCheckingEmail(false);
                              clearError("email");
                            }}
                            placeholder="merchant@company.com"
                            className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border transition-colors ${
                              errors.email
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          />
                        </div>

                        {isCheckingEmail && (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-on-surface-variant">
                            <span className="material-symbols-outlined text-sm animate-spin">
                              progress_activity
                            </span>
                            Checking email availability...
                          </p>
                        )}

                        {!isCheckingEmail &&
                          emailAvailability === true &&
                          !errors.email && (
                            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-600">
                              <span className="material-symbols-outlined text-sm">
                                check_circle
                              </span>
                              Email address is available.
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
                            errors.bdLocalMobile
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
                            value={bdLocalMobile}
                            aria-invalid={Boolean(errors.bdLocalMobile)}
                            onChange={(e) => {
                              setBdLocalMobile(
                                normalizeBdDigits(e.target.value),
                              );
                              clearError("bdLocalMobile");
                            }}
                            placeholder="1712345678"
                            className="w-full h-full px-3 bg-transparent text-on-surface font-mono tabular-nums focus:outline-none"
                          />
                        </div>
                        {errors.bdLocalMobile && (
                          <p
                            role="alert"
                            className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{errors.bdLocalMobile}</span>
                          </p>
                        )}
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
                            Confirm Password{" "}
                            <span className="text-error">*</span>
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
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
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
                          ) : confirmPassword &&
                            confirmPassword === password ? (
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

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleAdvanceStep}
                        className="w-full sm:w-auto min-h-[46px] px-6 py-3 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                      >
                        {isCheckingEmail ? (
                          <>
                            <span className="material-symbols-outlined animate-spin">
                              progress_activity
                            </span>
                            Checking Email...
                          </>
                        ) : (
                          <>
                            <span>
                              Continue to Identity &amp; Business Docs
                            </span>
                            <span className="material-symbols-outlined">
                              arrow_forward
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2 – IDENTITY VERIFICATION & BUSINESS DOCUMENTS */}
                {merchantStep === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="pb-2.5 border-b border-outline-variant/40">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-secondary font-semibold">
                          Step 2 · Part A
                        </p>
                        <h2 className="text-base font-bold text-on-surface mt-0.5">
                          Identity Verification
                        </h2>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Upload clear, uncropped images of your National ID and
                          owner portrait
                        </p>
                      </div>

                      <div>
                        <label className="block font-semibold text-on-surface mb-1.5">
                          NID Number <span className="text-error">*</span>
                        </label>
                        <div className="relative flex items-center">
                          <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                            badge
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={nidNumber}
                            aria-invalid={Boolean(errors.nidNumber)}
                            onChange={(e) => {
                              setNidNumber(
                                e.target.value
                                  .replace(/[^\d]/g, "")
                                  .slice(0, 17),
                              );
                              clearError("nidNumber");
                            }}
                            placeholder="10, 13, or 17-digit National ID number"
                            className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface font-mono tabular-nums focus:outline-none focus:ring-1 border ${
                              errors.nidNumber
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          />
                        </div>
                        {errors.nidNumber && (
                          <p
                            role="alert"
                            className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{errors.nidNumber}</span>
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DocumentUploadField
                          id="nidFrontUpload"
                          label="NID Front-side Image"
                          accept="image/jpeg,image/png,image/webp"
                          helperText="JPG or PNG · Clear front view"
                          fileData={nidFrontFile}
                          error={errors.nidFrontFile}
                          onSelectFile={(file) =>
                            attachFile(
                              file,
                              nidFrontFile,
                              setNidFrontFile,
                              "nidFrontFile",
                            )
                          }
                          onRemoveFile={() =>
                            removeFile(
                              nidFrontFile,
                              setNidFrontFile,
                              "nidFrontFile",
                            )
                          }
                        />

                        <DocumentUploadField
                          id="nidBackUpload"
                          label="NID Back-side Image"
                          accept="image/jpeg,image/png,image/webp"
                          helperText="JPG or PNG · Readable barcode"
                          fileData={nidBackFile}
                          error={errors.nidBackFile}
                          onSelectFile={(file) =>
                            attachFile(
                              file,
                              nidBackFile,
                              setNidBackFile,
                              "nidBackFile",
                            )
                          }
                          onRemoveFile={() =>
                            removeFile(
                              nidBackFile,
                              setNidBackFile,
                              "nidBackFile",
                            )
                          }
                        />
                      </div>

                      <DocumentUploadField
                        id="ownerPhotoUpload"
                        label="Owner's Live / Profile Photograph"
                        accept="image/jpeg,image/png,image/webp"
                        capture="user"
                        isPortrait
                        helperText="JPG or PNG · Front-facing portrait without sunglasses or glare"
                        fileData={ownerPhotoFile}
                        error={errors.ownerPhotoFile}
                        onSelectFile={(file) =>
                          attachFile(
                            file,
                            ownerPhotoFile,
                            setOwnerPhotoFile,
                            "ownerPhotoFile",
                          )
                        }
                        onRemoveFile={() =>
                          removeFile(
                            ownerPhotoFile,
                            setOwnerPhotoFile,
                            "ownerPhotoFile",
                          )
                        }
                      />
                    </div>

                    <div className="pt-4 border-t border-outline-variant/40 space-y-4">
                      <div className="pb-2 border-b border-outline-variant/40">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-secondary font-semibold">
                          Step 2 · Part B
                        </p>
                        <h2 className="text-base font-bold text-on-surface mt-0.5">
                          Business Documents
                        </h2>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Provide your active Trade License number, account
                          classification, and document scan
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                        <div>
                          <label className="block font-semibold text-on-surface mb-1.5">
                            Trade License Number{" "}
                            <span className="text-error">*</span>
                          </label>
                          <div className="relative flex items-center">
                            <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                              verified_user
                            </span>
                            <input
                              type="text"
                              required
                              value={tradeLicenseNumber}
                              aria-invalid={Boolean(errors.tradeLicenseNumber)}
                              onChange={(e) => {
                                setTradeLicenseNumber(e.target.value);
                                clearError("tradeLicenseNumber");
                              }}
                              placeholder="e.g. TRAD/DNCC/01928"
                              className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 border ${
                                errors.tradeLicenseNumber
                                  ? "bg-error/[0.04] border-error focus:ring-error"
                                  : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                              }`}
                            />
                          </div>
                          {errors.tradeLicenseNumber && (
                            <p
                              role="alert"
                              className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                            >
                              <span className="material-symbols-outlined text-[14px] shrink-0">
                                error
                              </span>
                              <span>{errors.tradeLicenseNumber}</span>
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="sellerType"
                            className="block font-semibold text-on-surface mb-1.5"
                          >
                            Seller Account Type{" "}
                            <span className="text-error">*</span>
                          </label>
                          <select
                            id="sellerType"
                            required
                            value={sellerType}
                            aria-invalid={Boolean(errors.sellerType)}
                            onChange={(e) => {
                              setSellerType(e.target.value);
                              clearError("sellerType");
                            }}
                            className={`w-full h-11 px-3 rounded-xl text-on-surface border focus:outline-none focus:ring-1 cursor-pointer ${
                              errors.sellerType
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          >
                            <option value="">Select seller category</option>
                            {Object.entries(SELLER_TYPES).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                          {errors.sellerType && (
                            <p
                              role="alert"
                              className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                            >
                              <span className="material-symbols-outlined text-[14px] shrink-0">
                                error
                              </span>
                              <span>{errors.sellerType}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <DocumentUploadField
                        id="tradeLicenseUpload"
                        label="Trade License Image (PDF/JPG/PNG)"
                        accept="application/pdf,image/jpeg,image/png"
                        helperText="PDF, JPG, or PNG · Up to 10 MB"
                        fileData={tradeLicenseFile}
                        error={errors.tradeLicenseFile}
                        onSelectFile={(file) =>
                          attachFile(
                            file,
                            tradeLicenseFile,
                            setTradeLicenseFile,
                            "tradeLicenseFile",
                            true,
                          )
                        }
                        onRemoveFile={() =>
                          removeFile(
                            tradeLicenseFile,
                            setTradeLicenseFile,
                            "tradeLicenseFile",
                          )
                        }
                      />
                    </div>

                    <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setErrors({});
                          setMerchantStep(1);
                        }}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-on-surface font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base">
                          arrow_back
                        </span>
                        <span>Back to Account Info</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleAdvanceStep}
                        className="min-h-[46px] px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-xs"
                      >
                        <span>Review &amp; Final Submission</span>
                        <span className="material-symbols-outlined text-base">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3 – FINAL SUBMISSION */}
                {merchantStep === 3 && (
                  <div className="space-y-5">
                    <div className="pb-3 border-b border-outline-variant/40">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-secondary font-semibold">
                        Final Submission
                      </p>
                      <h2 className="text-base font-bold text-on-surface mt-0.5">
                        Verify Submitted Information
                      </h2>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">
                        Confirm your personal details, NID documents, and trade
                        license before sending for admin review
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/55 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/40">
                          <span className="font-bold text-on-surface">
                            Account Information
                          </span>
                          <button
                            type="button"
                            onClick={() => setMerchantStep(1)}
                            className="text-primary hover:underline font-semibold text-[11px] cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Full Legal Name
                            </span>
                            <span className="font-semibold text-on-surface truncate">
                              {fullLegalName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Email Address
                            </span>
                            <span className="font-mono text-on-surface truncate">
                              {email}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Mobile (+880)
                            </span>
                            <span className="font-mono tabular-nums text-on-surface">
                              {formattedBdPhone}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/55 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/40">
                          <span className="font-bold text-on-surface">
                            Business Documents
                          </span>
                          <button
                            type="button"
                            onClick={() => setMerchantStep(2)}
                            className="text-primary hover:underline font-semibold text-[11px] cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Account Type
                            </span>
                            <span className="font-medium text-on-surface truncate">
                              {SELLER_TYPES[sellerType] ?? sellerType}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Trade License No.
                            </span>
                            <span className="font-mono font-semibold text-on-surface truncate">
                              {tradeLicenseNumber}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-on-surface-variant">
                              Trade License File
                            </span>
                            <span className="font-medium text-emerald-600 dark:text-emerald-400 truncate max-w-[160px]">
                              {tradeLicenseFile?.name}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/55 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/40">
                        <div>
                          <span className="font-bold text-on-surface">
                            Identity Verification
                          </span>
                          <span className="ml-2 font-mono tabular-nums text-[11px] text-on-surface-variant">
                            NID: {nidNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMerchantStep(2)}
                          className="text-primary hover:underline font-semibold text-[11px] cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          { label: "NID Front", file: nidFrontFile },
                          { label: "NID Back", file: nidBackFile },
                          {
                            label: "Owner Live Photo",
                            file: ownerPhotoFile,
                            portrait: true,
                          },
                        ].map((doc) => (
                          <div
                            key={doc.label}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50"
                          >
                            {doc.file?.previewUrl ? (
                              <img
                                src={doc.file.previewUrl}
                                alt={doc.label}
                                className={`w-10 h-10 object-cover shrink-0 ${
                                  doc.portrait ? "rounded-full" : "rounded-lg"
                                }`}
                              />
                            ) : (
                              <span className="material-symbols-outlined text-lg text-outline">
                                image
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-on-surface truncate">
                                {doc.label}
                              </p>
                              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 truncate">
                                {doc.file?.name || "Attached"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={infoVerified}
                            onChange={(e) => {
                              setInfoVerified(e.target.checked);
                              clearError("infoVerified");
                            }}
                            className="mt-0.5 w-4 h-4 rounded text-primary border-outline-variant accent-primary cursor-pointer"
                          />
                          <span className="text-xs text-on-surface leading-relaxed">
                            <span className="font-semibold">
                              Verify submitted information:
                            </span>{" "}
                            I confirm that my Legal Name, Bangladesh Mobile
                            Number, NID images, Owner Photograph, and Trade
                            License details are genuine and up to date.
                          </span>
                        </label>
                        {errors.infoVerified && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{errors.infoVerified}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sellerAgreementAccepted}
                            onChange={(e) => {
                              setSellerAgreementAccepted(e.target.checked);
                              clearError("sellerAgreementAccepted");
                            }}
                            className="mt-0.5 w-4 h-4 rounded text-primary border-outline-variant accent-primary cursor-pointer"
                          />
                          <span className="text-xs text-on-surface leading-relaxed">
                            <span className="font-semibold">
                              Accept Seller Agreement:
                            </span>{" "}
                            I agree to NexusMarket&apos;s Merchant Terms of
                            Service, Commercial Compliance Policy, and 7-Day
                            Doorstep Inspection Rules.
                          </span>
                        </label>
                        {errors.sellerAgreementAccepted && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{errors.sellerAgreementAccepted}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setErrors({});
                          setMerchantStep(2);
                        }}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-on-surface font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base">
                          arrow_back
                        </span>
                        <span>Back to Documents</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="min-h-[46px] px-6 py-3 bg-primary hover:bg-primary-container disabled:opacity-70 text-on-primary rounded-xl font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="material-symbols-outlined text-base animate-spin">
                              refresh
                            </span>
                            <span>Submitting Application...</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-lg">
                              verified_user
                            </span>
                            <span>Submit for Admin Review</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantRegistration;
