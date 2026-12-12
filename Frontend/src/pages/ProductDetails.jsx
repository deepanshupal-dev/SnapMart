import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import {
  Star,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RefreshCcw,
  ArrowLeft,
  PackageSearch,
} from "lucide-react";

import api from "../api/axios";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  // Global Wishlist Context
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  // Fetch Product from Backend
  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`products/${id}/`);

      const data = response.data;

      // Backend fields ko frontend format ke saath compatible banana
      const formattedProduct = {
        ...data,
        price: Number(data.price),
        oldPrice:
          data.old_price !== null && data.old_price !== undefined
            ? Number(data.old_price)
            : null,
        rating: Number(data.rating),
        reviews: Number(data.reviews),
        stock: Number(data.stock),
        features: Array.isArray(data.features) ? data.features : [],
      };

      setProduct(formattedProduct);
      setQuantity(1);
    } catch (err) {
      console.error("Product details fetch error:", err);

      setProduct(null);

      setError(
        err.response?.status === 404
          ? "This product is no longer available."
          : err.response?.data?.detail ||
              "Unable to load product details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

        <p className="mt-5 text-sm font-medium text-gray-500">
          Loading product details...
        </p>
      </div>
    );
  }

  // Product Not Found / Error State
  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <PackageSearch size={55} className="text-gray-400" />

        <h2 className="mt-5 text-3xl font-bold text-gray-800">
          {error === "This product is no longer available."
            ? "Product Not Found"
            : "Unable to Load Product"}
        </h2>

        <p className="mt-3 max-w-md text-gray-500">
          {error || "Sorry, we couldn't find the product you're looking for."}
        </p>

        {error !== "This product is no longer available." && (
          <button
            onClick={fetchProduct}
            className="mt-5 rounded-xl bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        )}

        <Link
          to="/products"
          className="mt-5 rounded-xl bg-gray-900 px-6 py-3 text-white transition hover:bg-blue-600"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  // Wishlist Status
  const wishlisted = isWishlisted(product.id);

  // Discount Calculation
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100,
        )
      : 0;

  const savings =
    product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice - product.price
      : 0;

  // Add to Cart
  const handleAddToCart = () => {
    if (product.stock <= 0) {
      alert("Sorry, this product is currently out of stock.");
      return;
    }

    if (quantity > product.stock) {
      alert(`Only ${product.stock} items are available.`);
      return;
    }

    addToCart(product, quantity);

    alert(`${quantity} ${product.name} added to cart!`);
  };

  // Toggle Wishlist
  const handleWishlist = () => {
    if (wishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        {/* Back Button */}
        <Link
          to="/products"
          className="mb-8 inline-flex items-center gap-2 text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Products
        </Link>

        {/* Breadcrumb */}
        <div className="mb-8 text-sm text-gray-500">
          Home / Shop / {product.category} /{" "}
          <span className="font-medium text-gray-900">{product.name}</span>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Product Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50">
            <img
              src={product.image || "/placeholder.png"}
              alt={product.name}
              className="h-full w-full object-cover"
            />

            {/* Discount Badge */}
            {discount > 0 && (
              <span className="absolute top-5 left-5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                {discount}% OFF
              </span>
            )}

            {/* Out of Stock Badge */}
            {product.stock <= 0 && (
              <span className="absolute bottom-5 left-5 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
                Out of Stock
              </span>
            )}

            {/* Wishlist Button */}
            <button
              onClick={handleWishlist}
              aria-label={
                wishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              className={`absolute top-5 right-5 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md transition ${
                wishlisted ? "text-red-500" : "text-gray-700 hover:text-red-500"
              }`}
            >
              <Heart size={22} fill={wishlisted ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold tracking-wider text-blue-600 uppercase">
              {product.category}
            </p>

            <h1 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="mt-5 flex items-center gap-2">
              <div className="flex items-center gap-1 text-yellow-400">
                <Star size={18} className="fill-yellow-400" />

                <span className="font-semibold text-gray-900">
                  {product.rating.toFixed(1)}
                </span>
              </div>

              <span className="text-gray-400">({product.reviews} Reviews)</span>
            </div>

            {/* Price */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <span className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              {product.oldPrice > product.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ₹{product.oldPrice.toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm font-semibold text-green-600">
                    Save ₹{savings.toLocaleString("en-IN")}
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="mt-7 leading-relaxed text-gray-500">
              {product.description || "No description available."}
            </p>

            {/* Features */}
            {product.features.length > 0 && (
              <div className="mt-7">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Product Highlights
                </h3>

                <ul className="space-y-2">
                  {product.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />

                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Stock Information */}
            <div className="mt-6">
              {product.stock > 5 ? (
                <p className="text-sm font-medium text-green-600">In Stock</p>
              ) : product.stock > 0 ? (
                <p className="text-sm font-medium text-orange-600">
                  Only {product.stock} items left!
                </p>
              ) : (
                <p className="text-sm font-medium text-red-600">
                  Currently Out of Stock
                </p>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-gray-900">
                Quantity
              </p>

              <div className="flex w-fit items-center rounded-lg border border-gray-200">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1 || product.stock <= 0}
                  aria-label="Decrease quantity"
                  className="p-3 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={16} />
                </button>

                <span className="px-5 font-semibold">{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity((prev) => Math.min(product.stock, prev + 1))
                  }
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="p-3 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 py-4 font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                <ShoppingCart size={19} />

                {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
              </button>

              {/* Buy Now */}
              <button
                onClick={() => alert("Buy Now feature coming soon!")}
                disabled={product.stock <= 0}
                className="flex-1 rounded-xl bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                Buy Now
              </button>

              {/* Wishlist */}
              <button
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className={`flex items-center justify-center rounded-xl border p-4 transition ${
                  wishlisted
                    ? "border-red-200 bg-red-50 text-red-500"
                    : "border-gray-200 text-gray-700 hover:text-red-500"
                }`}
              >
                <Heart size={21} fill={wishlisted ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Wishlist Status */}
            {wishlisted && (
              <p className="mt-3 text-sm font-medium text-red-500">
                ❤️ Added to your wishlist
              </p>
            )}

            {/* Services */}
            <div className="mt-10 grid grid-cols-1 gap-5 border-t border-gray-200 pt-8 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Truck className="shrink-0 text-blue-600" size={23} />

                <span className="text-xs text-gray-600">Fast Delivery</span>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="shrink-0 text-blue-600" size={23} />

                <span className="text-xs text-gray-600">Secure Payment</span>
              </div>

              <div className="flex items-center gap-3">
                <RefreshCcw className="shrink-0 text-blue-600" size={23} />

                <span className="text-xs text-gray-600">Easy Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
