import { useNavigate } from "react-router";

const Registration = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full flex-1 flex items-center justify-center py-6 sm:py-12 px-gutter">
      <div className="w-full max-w-[1040px] space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold text-primary">
            NexusMarket Onboarding
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight font-[family-name:var(--font-headline-lg)] text-balance">
            Choose Your Registration Portal
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-lg mx-auto leading-relaxed">
            Buyer and Merchant registrations are separated into dedicated
            onboarding experiences built for your account needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/12 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">
                    shopping_bag
                  </span>
                </div>
                <span className="text-[11px] font-mono tabular-nums font-semibold text-primary">
                  Instant Access
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-on-surface">
                  Buyer Registration
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  For customers shopping on NexusMarket. Includes saved delivery
                  addresses, wishlist sync, bKash/Nagad tokens, and live order
                  tracking.
                </p>
              </div>
              <ul className="space-y-2 text-xs text-on-surface-variant pt-3 border-t border-outline-variant/40">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-primary">
                    check_circle
                  </span>
                  <span>Single-step quick account activation</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-primary">
                    check_circle
                  </span>
                  <span>Bangladesh +880 &amp; delivery city setup</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => navigate("/register/buyer")}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Register as Buyer</span>
              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-secondary/12 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">
                    storefront
                  </span>
                </div>
                <span className="text-[11px] font-mono tabular-nums font-semibold text-secondary">
                  3-Step KYC
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-on-surface">
                  Merchant Registration
                </h2>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  For commercial sellers and brands. Dedicated 3-step onboarding
                  with Account Setup, NID KYC upload, and Trade License review.
                </p>
              </div>
              <ul className="space-y-2 text-xs text-on-surface-variant pt-3 border-t border-outline-variant/40">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-secondary">
                    check_circle
                  </span>
                  <span>NID front/back &amp; live photo verification</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-secondary">
                    check_circle
                  </span>
                  <span>Trade License upload &amp; 0% Month-1 commission</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => navigate("/register/merchant")}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-secondary hover:opacity-95 text-on-secondary text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Register as Merchant</span>
              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registration;
