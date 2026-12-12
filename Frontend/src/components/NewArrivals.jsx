import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ArrowRight, Heart, ShoppingBag, Star, RefreshCw } from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import api from "../api/axios";

const NewArrivals = () => {
  const [newProducts, setNewProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Global Cart Context
  const { addToCart } = useCart();

  // Global Wishlist Context
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  // Fetch Latest Products
  const fetchNewArrivals = async () => {
    try {
      setLoading(true);
      setError("");

      // Latest products first
      const response = await api.get("products/?ordering=-created_at");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      // Backend data ko frontend format mein convert karna
      const formattedProducts = data.map((product) => {
        const price = Number(product.price);

        const oldPrice =
          product.old_price !== null && product.old_price !== undefined
            ? Number(product.old_price)
            : null;

        const discount =
          oldPrice && oldPrice > price
            ? Math.round(((oldPrice - price) / oldPrice) * 100)
            : 0;

        return {
          ...product,
          price,
          oldPrice,
          discount,
          rating: Number(product.rating) || 0,
          reviews: Number(product.reviews) || 0,
          stock: Number(product.stock) || 0,
        };
      });

      // Latest 4 products
      setNewProducts(formattedProducts.slice(0, 4));
    } catch (err) {
      console.error("New arrivals error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load new arrivals. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Load products when component mounts
  useEffect(() => {
    fetchNewArrivals();
  }, []);

  // Add Product to Cart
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
    <section className="bg-white py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500 sm:text-sm">
              Just Arrived
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              New <span className="text-orange-500">Arrivals.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
              Explore our latest collection and discover something fresh,
              stylish and special.
            </p>
          </div>

          <Link
            to="/products"
            className="group inline-flex items-center gap-2 text-sm font-bold text-gray-900 transition hover:text-orange-500"
          >
            Explore Collection
            <ArrowRight
              size={19}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 sm:rounded-3xl"
              >
                <div className="aspect-4/5 bg-gray-100" />

                <div className="space-y-3 p-4 sm:p-5">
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
              onClick={fetchNewArrivals}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && newProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {newProducts.map((product) => {
              const wishlisted = isWishlisted(product.id);

              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/60 sm:rounded-3xl"
                >
                  {/* Product Image */}
                  <div className="relative aspect-4/5 overflow-hidden bg-gray-100">
                    <Link to={`/products/${product.id}`}>
                      <img
                        src={product.image || "/placeholder.png"}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </Link>

                    {/* New Badge */}
                    <span className="absolute top-3 left-3 rounded-full bg-black px-3 py-2 text-[9px] font-extrabold tracking-wider text-white sm:text-[10px]">
                      NEW ARRIVAL
                    </span>

                    {/* Discount */}
                    {product.discount > 0 && (
                      <span className="absolute bottom-3 left-3 rounded-lg bg-orange-500 px-3 py-2 text-[10px] font-bold text-white sm:text-xs">
                        {product.discount}% OFF
                      </span>
                    )}

                    {/* Wishlist */}
                    <button
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        wishlisted
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-all duration-300 ${
                        wishlisted
                          ? "bg-red-500 text-white"
                          : "bg-white text-gray-700 hover:bg-red-500 hover:text-white"
                      }`}
                    >
                      <Heart
                        size={17}
                        fill={wishlisted ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  {/* Product Details */}
                  <div className="p-3 sm:p-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-orange-500 sm:text-xs">
                      {product.category}
                    </p>

                    <Link to={`/products/${product.id}`}>
                      <h3 className="mt-2 min-h-10 line-clamp-2 text-sm font-bold text-gray-900 transition-colors hover:text-orange-500 sm:text-base">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Rating */}
                    <div className="mt-3 flex items-center gap-1.5">
                      <Star
                        size={14}
                        fill="currentColor"
                        className="text-yellow-500"
                      />

                      <span className="text-xs font-bold text-gray-800">
                        {product.rating.toFixed(1)}
                      </span>

                      <span className="text-[10px] text-gray-400 sm:text-xs">
                        ({product.reviews})
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-gray-900 sm:text-lg">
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

                    {/* Add To Cart */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock <= 0}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white transition-all duration-300 sm:text-sm ${
                        product.stock <= 0
                          ? "cursor-not-allowed bg-gray-400"
                          : "bg-[#171717] hover:bg-orange-500"
                      }`}
                    >
                      <ShoppingBag size={16} />

                      {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && newProducts.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-gray-500">
              No new arrivals available right now.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default NewArrivals;
