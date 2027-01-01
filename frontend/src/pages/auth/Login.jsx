import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export const Login = ({
  merchantApplicationStatus = "approved",
  onMerchantStatusChange = () => {},
  onLoginSuccess = () => {},
  initialRole = "buyer",
  roleNonce = 0,
}) => {
  const [loginRole, setLoginRole] = useState(
    initialRole === "merchant" ? "merchant" : "buyer",
  );
  const [email, setEmail] = useState(
    initialRole === "merchant" ? "asif@gmail.com" : "asifshanto@gmail.com",
  );
  const [password, setPassword] = useState("Sazzad123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signedInSuccess, setSignedInSuccess] = useState(false);
  const [signedInStatusLabel, setSignedInStatusLabel] = useState("");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const nextRole = initialRole === "merchant" ? "merchant" : "buyer";
    setLoginRole(nextRole);
    setEmail(
      nextRole === "merchant" ? "asif@gmail.com" : "asifshanto@gmail.com",
    );
    setPassword("Sazzad123");
    setShowPassword(false);
    setNotice("");
    setFormError("");
    setSignedInSuccess(false);
  }, [initialRole, roleNonce]);

  const isMerchant = loginRole === "merchant";

  const handleRoleChange = (role) => {
    setLoginRole(role);
    setNotice("");
    setFormError("");
    setShowPassword(false);
    setPassword("Sazzad123");
    if (role === "merchant") {
      setEmail("asif@gmail.com");
    } else {
      setEmail("asifshanto@gmail.com");
    }
  };

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setFormError("Email and password are required.");
      return;
    }

    setFormError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        {
          email: trimmedEmail,
          password,
          accountType: loginRole,
        },
      );
      const { token, user, merchantApplicationStatus, hasStore } =
        response.data;

      console.log("--->", response.data);

      if (!token || !user) {
        throw new Error("Invalid authentication response.");
      }

      // Verify selected account type against backend role
      if (user.role !== loginRole) {
        throw new Error(
          `This account is registered as ${user.role}, not ${loginRole}.`,
        );
      }

      // Save authentication information
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLoginSuccess(user.role, user.email);

      setSignedInStatusLabel("Login successful!");
      setSignedInSuccess(true);

      // Redirect based on authenticated account
      setTimeout(() => {
        if (user.role === "buyer") {
          navigate("/buyer");
        } else if (user.role === "merchant") {
          if (merchantApplicationStatus === "pending") {
            onMerchantStatusChange("pending");
            navigate("/merchant/application-status");
          } else if (merchantApplicationStatus === "rejected") {
            onMerchantStatusChange("rejected");
            navigate("/merchant/application-status");
          } else if (merchantApplicationStatus === "approved") {
            navigate(hasStore ? "/merchant/dashboard" : "/merchant/no-store");
          } else {
            throw new Error("Merchant application status unavailable.");
          }
        } else {
          throw new Error("Unsupported account role.");
        }
      }, 500);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please try again.";

      setFormError(message);
      setSignedInSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex-1 flex items-center justify-center py-6 sm:py-12 px-gutter">
      <div className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant/60 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl relative overflow-hidden transition-colors">
        {/* Subtle Ambient Glow */}

        <div
          className={`absolute -top-12 -right-12 w-48 h-48 rounded-full blur-2xl pointer-events-none transition-colors duration-500 ${
            isMerchant ? "bg-secondary/12" : "bg-primary/10"
          }`}
        />

        {/* Brand Header */}
        <div className="text-center mb-6 relative z-10">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md transition-colors duration-300 ${
              isMerchant
                ? "bg-secondary text-on-secondary"
                : "bg-primary text-on-primary"
            }`}
          >
            <span className="material-symbols-outlined text-2xl select-none">
              {isMerchant ? "storefront" : "shopping_bag"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-on-surface tracking-tight text-balance">
            {isMerchant ? "Merchant Sign In" : "Buyer Sign In"}
          </h1>
          <p className="text-xs text-outline mt-1 max-w-sm mx-auto leading-relaxed">
            {isMerchant
              ? "Access your seller hub, storefront inventory, order fulfillment, and payout settlements."
              : "Track your orders, manage saved delivery addresses, payment tokens, and wishlist."}
          </p>
        </div>

        {/* Dedicated Role Switcher: Buyer Sign In vs Merchant Sign In */}
        <div
          role="tablist"
          aria-label="Choose sign in account type"
          className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container-low rounded-xl border border-outline-variant/50 mb-6 text-xs font-semibold relative z-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isMerchant}
            onClick={() => handleRoleChange("buyer")}
            className={`min-h-[42px] sm:min-h-[38px] py-2 px-2.5 sm:px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0 ${
              !isMerchant
                ? "bg-surface-container-lowest text-primary font-bold shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-base shrink-0">
              shopping_bag
            </span>
            <span className="truncate">Buyer Login</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isMerchant}
            onClick={() => handleRoleChange("merchant")}
            className={`min-h-[42px] sm:min-h-[38px] py-2 px-2.5 sm:px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0 ${
              isMerchant
                ? "bg-surface-container-lowest text-secondary font-bold shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-base shrink-0">
              storefront
            </span>
            <span className="truncate">Merchant Login</span>
          </button>
        </div>

        {signedInSuccess ? (
          <div className="text-center py-6 space-y-2 relative z-10">
            <div className="w-12 h-12 rounded-full bg-secondary/15 text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">check</span>
            </div>
            <h2 className="font-bold text-sm text-on-surface">
              {isMerchant ? "Merchant Signed In" : "Buyer Signed In"}
            </h2>
            <p className="text-xs text-outline">{signedInStatusLabel}</p>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 text-xs relative z-10"
          >
            {/* Email / Phone Field */}
            <div>
              <label
                htmlFor="signInEmailInput"
                className="block font-medium text-on-surface mb-1.5"
              >
                {isMerchant
                  ? "Merchant Email or Store Contact"
                  : "Buyer Email or Mobile Number"}
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none select-none">
                  {isMerchant ? "storefront" : "alternate_email"}
                </span>
                <input
                  id="signInEmailInput"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder={
                    isMerchant
                      ? "e.g. merchant@nexus.market"
                      : "e.g. asifshanto@gmail.com or +880 1712..."
                  }
                  className="w-full h-11 sm:h-10 pl-9 pr-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Password Field with Show/Hide Toggle */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="signInPasswordInput"
                  className="font-medium text-on-surface"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      isMerchant
                        ? "Password reset instructions have been sent to your registered merchant email."
                        : "Password reset link has been dispatched to your buyer email address.",
                    )
                  }
                  className="text-xs text-primary hover:underline font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none select-none">
                  lock
                </span>
                <input
                  id="signInPasswordInput"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full h-11 sm:h-10 pl-9 pr-11 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary font-mono text-xs"
                />
                <button
                  id="togglePasswordBtn"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high/60 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg select-none">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-error/10 border border-error/30 text-error flex items-center gap-2 text-xs font-medium"
              >
                <span className="material-symbols-outlined text-base shrink-0">
                  error
                </span>
                <span>{formError}</span>
              </div>
            )}

            {notice && (
              <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-on-surface flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-primary text-base shrink-0">
                    info
                  </span>
                  <span>{notice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice("")}
                  aria-label="Dismiss notice"
                  className="text-outline hover:text-on-surface cursor-pointer text-sm shrink-0"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Remember Me */}
            <div className="flex flex-wrap items-center justify-between gap-2 py-1">
              <label className="flex items-center gap-2 cursor-pointer min-h-[36px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-primary border-outline-variant accent-primary cursor-pointer"
                />
                <span className="text-on-surface font-medium">
                  Keep me signed in
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[46px] py-3 px-4 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-bold text-xs shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">
                    refresh
                  </span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>
                    {isMerchant
                      ? "Sign In to Seller Hub"
                      : "Sign In to Buyer Account"}
                  </span>
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </>
              )}
            </button>

            {/* Seamless Auth Alternatives */}
            <div className="pt-4 border-t border-outline-variant/40 space-y-2.5">
              <span className="text-[11px] text-center block text-outline">
                Or continue seamlessly with
              </span>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      isMerchant
                        ? "Connecting Google Workspace for Merchant verification..."
                        : "Connecting to Google authentication...",
                    )
                  }
                  className="min-h-[42px] sm:min-h-[38px] px-3 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/60 rounded-xl flex items-center justify-center gap-2 font-medium text-on-surface transition-colors cursor-pointer"
                >
                  <span className="font-bold text-red-500">G</span>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotice(
                      isMerchant
                        ? "Dispatching OTP to your registered merchant phone..."
                        : "Authenticating with bKash One-Tap Token...",
                    )
                  }
                  className={`min-h-[42px] sm:min-h-[38px] px-3 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/60 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer ${
                    isMerchant
                      ? "text-on-surface"
                      : "text-pink-600 dark:text-pink-400"
                  }`}
                >
                  {isMerchant ? (
                    <>
                      <span className="material-symbols-outlined text-base text-secondary">
                        sms
                      </span>
                      <span>Mobile OTP</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold">bK</span>
                      <span>bKash ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Role-Specific Registration Footer Link */}
        <div className="mt-6 text-center pt-4 border-t border-outline-variant/30 text-xs text-outline relative z-10">
          {isMerchant ? (
            <div>
              Want to sell on NexusMarket?{" "}
              <button
                type="button"
                onClick={() => navigate("merchant-signup")}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Become a Seller
              </button>
            </div>
          ) : (
            <div>
              New to NexusMarket?{" "}
              <button
                type="button"
                onClick={() => navigate("buyer-signup")}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Create Buyer Account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
