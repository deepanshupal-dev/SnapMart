import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  Star,
  ShoppingBag,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../api/axios";

function TrendingProducts() {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Global Cart
  const { addToCart } = useCart();

  // Global Wishlist
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  // Fetch products from Django Backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("products/");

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
          rating: Number(product.rating) || 0,
          reviews: Number(product.reviews) || 0,
          stock: Number(product.stock) || 0,
          discount,
          badge:
            product.stock === 0
              ? "OUT OF STOCK"
              : product.rating >= 4.5
                ? "POPULAR"
                : "TRENDING",
        };
      });

      setProducts(formattedProducts);
    } catch (err) {
      console.error("Trending products error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load trending products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Load products when component mounts
  useEffect(() => {
    fetchProducts();
  }, []);

  // Dynamic Categories
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  // Filter Products
  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter(
          (product) =>
            product.category.toLowerCase() === activeCategory.toLowerCase(),
        );

  // Add to Cart
  const handleAddToCart = (product) => {
    if (product.stock <= 0) {
      alert("Sorry, this product is currently out of stock.");
      return;
    }

    addToCart(product, 1);

    alert(`${product.name} added to cart!`);
  };

  // Add / Remove Wishlist
  const handleWishlist = (product) => {
    if (isWishlisted(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-widest text-orange-500">
              Our Collection
            </span>

            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Trending Products
            </h2>

            <p className="mt-3 max-w-lg text-gray-500">
              Explore our most popular products, carefully selected to make your
              everyday shopping better.
            </p>
          </div>

          <Link
            to="/products"
            className="group flex items-center gap-2 font-semibold text-gray-900 transition hover:text-orange-500"
          >
            View All Products
            <ArrowRight
              size={19}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Category Filters */}
        {!loading && !error && products.length > 0 && (
          <div className="mb-10 flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  activeCategory === category
                    ? "bg-orange-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-500"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100"
              >
                <div className="h-64 bg-gray-100" />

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
              onClick={fetchProducts}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Product Image */}
                <div className="relative overflow-hidden bg-gray-100">
                  <Link to={`/products/${product.id}`}>
                    <img
                      src={product.image || "/placeholder.png"}
                      alt={product.name}
                      loading="lazy"
                      className="h-64 w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  </Link>

                  {/* Product Badge */}
                  <span
                    className={`absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm ${
                      product.stock === 0 ? "text-red-500" : "text-orange-500"
                    }`}
                  >
                    {product.badge}
                  </span>

                  {/* Wishlist Button */}
                  <button
                    onClick={() => handleWishlist(product)}
                    aria-label={
                      isWishlisted(product.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-orange-50"
                  >
                    <Heart
                      size={19}
                      className={
                        isWishlisted(product.id)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-700"
                      }
                    />
                  </button>

                  {/* Discount */}
                  {product.discount > 0 && (
                    <span className="absolute bottom-4 left-4 rounded-md bg-red-500 px-2.5 py-1 text-xs font-semibold text-white">
                      {product.discount}% OFF
                    </span>
                  )}
                </div>

                {/* Product Details */}
                <div className="p-5">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                    {product.category}
                  </p>

                  <Link to={`/products/${product.id}`}>
                    <h3 className="mb-2 line-clamp-1 text-lg font-semibold text-gray-900 transition hover:text-orange-500">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Rating */}
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star size={15} className="fill-yellow-500" />

                      <span className="text-sm font-semibold text-gray-700">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <span className="text-xs text-gray-400">
                      ({product.reviews} reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mb-5 flex items-center gap-2">
                    <span className="text-xl font-bold text-gray-900">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    {product.oldPrice && product.oldPrice > product.price && (
                      <span className="text-sm text-gray-400 line-through">
                        ₹{product.oldPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  {/* Stock Information */}
                  {product.stock > 0 && product.stock <= 5 && (
                    <p className="mb-3 text-xs font-medium text-orange-500">
                      Only {product.stock} left in stock!
                    </p>
                  )}

                  {/* Add to Cart */}
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition ${
                      product.stock <= 0
                        ? "cursor-not-allowed bg-gray-400"
                        : "bg-gray-900 hover:bg-orange-500"
                    }`}
                  >
                    <ShoppingBag size={17} />

                    {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}

                    {product.stock > 0 && <ArrowUpRight size={16} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-gray-500">
              {products.length === 0
                ? "No products available right now."
                : "No products found in this category."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default TrendingProducts;
