import { useState, useMemo } from "react";

const BuyerReviews = ({
  reviews = [],
  orders = [],
  onSaveReview,
  onDeleteReview
}) => {
  const [activeTab, setActiveTab] = useState("published");
  const [draftTarget, setDraftTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const pendingProducts = useMemo(() => {
    const reviewedProductIds = new Set(reviews.map((r) => r.productId));
    const list = [];
    orders
      .filter((o) => o.status === "Delivered")
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          if (!reviewedProductIds.has(item.productId)) {
            list.push({
              ...item,
              orderId: order.id,
              orderDate: order.date
            });
          }
        });
      });
    return list;
  }, [orders, reviews]);

  const startWrite = (item) => {
    setDraftTarget({
      mode: "new",
      productId: item.productId,
      orderId: item.orderId,
      productTitle: item.title,
      vendorName: item.vendorName
    });
    setRating(5);
    setComment("");
    setError("");
  };

  const startEdit = (rev) => {
    setDraftTarget({
      mode: "edit",
      id: rev.id,
      productId: rev.productId,
      orderId: rev.orderId,
      productTitle: rev.productTitle,
      vendorName: rev.vendorName
    });
    setRating(rev.rating);
    setComment(rev.comment);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 10) {
      setError("Please share at least 10 characters about your product experience.");
      return;
    }

    onSaveReview({
      id: draftTarget.id || `brev-${Date.now()}`,
      productId: draftTarget.productId,
      orderId: draftTarget.orderId,
      productTitle: draftTarget.productTitle,
      vendorName: draftTarget.vendorName,
      rating,
      date: "Just now",
      comment: comment.trim()
    });

    setDraftTarget(null);
    setComment("");
    setError("");
    setActiveTab("published");
  };

  return (
    <div className="flex flex-col gap-6 text-xs">
      {/* Header & Tabs */}
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface">Product Reviews</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Verified buyer feedback across delivered NexusMarket purchases
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("published")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "published"
                ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Published ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "pending"
                ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Awaiting Review ({pendingProducts.length})
          </button>
        </div>
      </div>

      {/* Review Composer */}
      {draftTarget && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-primary/50 rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div className="pb-3 border-b border-outline-variant/40 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-on-surface">{draftTarget.productTitle}</h3>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                {draftTarget.vendorName} · Order #{draftTarget.orderId}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDraftTarget(null)}
              className="text-xs text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-on-surface">Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 cursor-pointer"
                >
                  <span
                    className={`material-symbols-outlined text-xl ${
                      star <= rating ? "text-amber-500 fill-1" : "text-outline"
                    }`}
                  >
                    star
                  </span>
                </button>
              ))}
              <span className="ml-2 font-mono text-on-surface-variant">{rating}/5</span>
            </div>
          </div>

          <div>
            <label className="block font-medium text-on-surface mb-1.5">Review Comment</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (error) setError("");
              }}
              placeholder="Share build quality, delivery speed, and real-world impressions..."
              className="w-full p-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {error && (
              <p role="alert" className="mt-1 text-[11px] font-medium text-error">
                {error}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDraftTarget(null)}
              className="px-4 py-2 rounded-xl border border-outline-variant/70 text-on-surface font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold cursor-pointer"
            >
              {draftTarget.mode === "edit" ? "Update Review" : "Publish Review"}
            </button>
          </div>
        </form>
      )}

      {/* Published vs Pending List */}
      {activeTab === "published" ? (
        reviews.length === 0 ? (
          <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-on-surface">No reviews published yet</p>
            <p className="text-xs text-on-surface-variant">
              Switch to Awaiting Review to rate your delivered items.
            </p>
          </section>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
                  <div>
                    <h3 className="text-sm font-bold text-on-surface">{rev.productTitle}</h3>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      {rev.vendorName} · Order #{rev.orderId} · {rev.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={`material-symbols-outlined text-base ${
                          s <= rev.rating ? "fill-1" : "text-outline-variant"
                        }`}
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-on-surface leading-relaxed">{rev.comment}</p>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(rev)}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface hover:text-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReview(rev.id)}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-semibold text-error hover:bg-error/5 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : pendingProducts.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-on-surface">All delivered purchases reviewed</p>
          <p className="text-xs text-on-surface-variant">
            Thank you for helping the NexusMarket buyer community.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingProducts.map((item) => (
            <article
              key={`${item.orderId}-${item.productId}`}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-outline-variant/40 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center shrink-0 text-outline">
                    <span className="material-symbols-outlined">inventory_2</span>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-on-surface truncate">{item.title}</p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                    {item.vendorName} · Delivered ({item.orderDate})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startWrite(item)}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Write Review
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};


export default BuyerReviews