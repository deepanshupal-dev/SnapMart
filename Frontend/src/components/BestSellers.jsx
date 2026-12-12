import { useEffect, useState } from "react";
import { ArrowRight, Heart, ShoppingBag, Star, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../api/axios";

function BestSellers() {
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Global Cart
  const { addToCart } = useCart();

  // Global Wishlist
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  // Fetch Best Seller Products
  const fetchBestSellers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("products/");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      // Convert backend data into frontend format
      const formattedProducts = data.map((product) => {
        const price = Number(product.price);

        const oldPrice =
          product.old_price !== null && product.old_price !== undefined
            ? Number(product.old_price)
            : null;

        return {
          ...product,
          price,
          oldPrice,
          rating: Number(product.rating) || 0,
          reviews: Number(product.reviews) || 0,
          stock: Number(product.stock) || 0,
        };
      });

      // Select top 4 products based on reviews and rating
      const sortedProducts = formattedProducts
        .filter((product) => product.is_active !== false)
        .sort((a, b) => {
          if (b.reviews !== a.reviews) {
            return b.reviews - a.reviews;
          }

          return b.rating - a.rating;
        })
        .slice(0, 4);

      setBestSellers(sortedProducts);
    } catch (err) {
      console.error("Best sellers error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load best sellers. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Load products when component mounts
  useEffect(() => {
    fetchBestSellers();
  }, []);

  // Add to Cart
  const handleAddToCart = (product) => {
    if (product.stock <= 0) {
      alert("Sorry, this product is currently out of stock.");
      return;
    }

    addToCart(product, 1);

    alert(`${product.name} added to cart successfully!`);
  };

  // Toggle Wishlist
  const toggleWishlist = (product) => {
    if (isWishlisted(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <section className="bg-[#faf8f5] px-5 py-16 md:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-500">
              Customer Favourites
            </p>

            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
              Our Best Sellers
            </h2>

            <p className="mt-3 max-w-lg text-gray-500">
              Explore the products customers love the most. Quality picks, made
              for everyday living.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 font-semibold text-gray-900 transition hover:text-orange-500"
          >
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 gap-5 md:gap-7 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="aspect-4/5 bg-gray-100" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-gray-100" />
                  <div className="h-5 w-3/4 rounded bg-gray-100" />
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                  <div className="h-10 rounded-xl bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-12 text-center">
            <p className="mb-5 text-gray-700">{error}</p>

            <button
              onClick={fetchBestSellers}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && bestSellers.length > 0 && (
          <div className="grid grid-cols-2 gap-5 md:gap-7 lg:grid-cols-4">
            {bestSellers.map((product, index) => (
              <div
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:shadow-xl"
              >
                {/* Product Image */}
                <div className="relative aspect-4/5 overflow-hidden bg-gray-100">
                  <Link to={`/products/${product.id}`}>
                    <img
                      src={product.image || "/placeholder.png"}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                  </Link>

                  {/* Product Badge */}
                  <span className="absolute top-3 left-3 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white">
                    {index === 0
                      ? "Best Seller"
                      : index === 1
                        ? "Popular"
                        : "Trending"}
                  </span>

                  {/* Wishlist Button */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    aria-label={
                      isWishlisted(product.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
                  >
                    <Heart
                      size={18}
                      className={
                        isWishlisted(product.id)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-700"
                      }
                    />
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-3 md:p-5">
                  <p className="mb-2 text-xs text-gray-400">
                    {product.category}
                  </p>

                  <Link to={`/products/${product.id}`}>
                    <h3 className="min-h-10 line-clamp-2 text-sm font-semibold text-gray-900 transition hover:text-orange-500 md:text-base">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Rating */}
                  <div className="mt-3 flex items-center gap-1">
                    <Star
                      size={14}
                      className="fill-yellow-400 text-yellow-400"
                    />

                    <span className="text-sm font-medium text-gray-700">
                      {product.rating.toFixed(1)}
                    </span>

                    <span className="text-xs text-gray-400">
                      ({product.reviews})
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-bold text-gray-900">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    {product.oldPrice && product.oldPrice > product.price && (
                      <span className="text-xs text-gray-400 line-through">
                        ₹{product.oldPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {/* Stock Information */}
                  {product.stock > 0 && product.stock <= 5 && (
                    <p className="mt-2 text-xs font-medium text-orange-500">
                      Only {product.stock} left in stock!
                    </p>
                  )}

                  {/* Add to Cart */}
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0}
                    className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white transition ${
                      product.stock <= 0
                        ? "cursor-not-allowed bg-gray-400"
                        : "bg-gray-900 hover:bg-orange-500"
                    }`}
                  >
                    <ShoppingBag size={16} />

                    {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && bestSellers.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-gray-500">
              No best-selling products available right now.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default BestSellers;
