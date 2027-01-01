const BuyerWishlist = ({
  products = [],
  formatPrice,
  onAddToCart,
  onRemoveFromWishlist,
  onBrowseCatalog,
}) => {
  return (
    <div className="flex flex-col gap-6 text-xs">
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface">
            Saved Wishlist
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
            {products.length} saved product{products.length === 1 ? "" : "s"} ·
            Live availability synced
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseCatalog}
          className="px-4 py-2 rounded-xl border border-outline-variant/60 hover:border-primary text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          <span>Discover More Products</span>
        </button>
      </div>

      {products.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-container-low text-outline flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">
              favorite_border
            </span>
          </div>
          <h3 className="text-sm font-bold text-on-surface">
            Your wishlist is empty
          </h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            Save hardware, audio gear, and studio accessories while browsing to
            track stock and add to cart later.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
          >
            Browse Marketplace
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {products.map((product) => {
            const isAvailable = product.inStock !== false;
            const isLowStock = Boolean(product.isLowStock);

            return (
              <article
                key={product.id}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-surface-container-low border-b border-outline-variant/40 overflow-hidden relative">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant gap-1 p-4 text-center">
                        <span className="material-symbols-outlined text-2xl">
                          inventory_2
                        </span>
                        <span className="text-[11px] font-medium">
                          {product.title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-on-surface-variant">
                      <span className="truncate">
                        {product.vendor?.name ||
                          product.brand ||
                          "Verified Store"}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                          !isAvailable
                            ? "text-error"
                            : isLowStock
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]">
                          {!isAvailable
                            ? "cancel"
                            : isLowStock
                              ? "warning"
                              : "check_circle"}
                        </span>
                        <span>
                          {!isAvailable
                            ? "Out of Stock"
                            : isLowStock
                              ? "Low Stock"
                              : "In Stock"}
                        </span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-on-surface leading-snug line-clamp-2">
                      {product.title}
                    </h3>

                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-base font-extrabold text-on-surface font-mono tabular-nums">
                        {formatPrice(product.priceBDT)}
                      </span>
                      {product.originalPriceBDT > product.priceBDT && (
                        <span className="text-xs text-outline line-through font-mono tabular-nums">
                          {formatPrice(product.originalPriceBDT)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-outline-variant/40 flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onAddToCart(product)}
                    className="flex-1 py-2 px-3 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-50 text-on-primary font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">
                      shopping_bag
                    </span>
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFromWishlist(product.id)}
                    aria-label={`Remove ${product.title} from wishlist`}
                    className="py-2 px-3 rounded-xl border border-outline-variant/60 hover:border-error text-on-surface-variant hover:text-error transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">
                      delete
                    </span>
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default BuyerWishlist;
