import { useEffect, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  Star,
  Heart,
  ShoppingCart,
  PackageSearch,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import api from "../api/axios";
import { getCategories } from "../api/categoryApi";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const navigate = useNavigate();

  const { addToCart } = useCart();

  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("products/", {
        skipAuth: true,
      });

      const productData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];

      const formattedProducts = productData.map((product) => ({
        ...product,
        price: Number(product.price),
        oldPrice:
          product.old_price !== null && product.old_price !== undefined
            ? Number(product.old_price)
            : null,
        rating: Number(product.rating),
        reviews: Number(product.reviews),
        stock: Number(product.stock),
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error("Products fetch error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setCategoryError("");

      const response = await api.get("categories/", {
        skipAuth: true,
      });

      const categoryData = Array.isArray(response)
        ? response
        : response?.results || [];

      const activeCategories = categoryData.filter((item) => item.is_active);

      setCategories(activeCategories);

      setCategory((currentCategory) => {
        if (
          currentCategory !== "All" &&
          !activeCategories.some((item) => item.name === currentCategory)
        ) {
          return "All";
        }

        return currentCategory;
      });
    } catch (err) {
      console.error("Categories fetch error:", err);

      setCategoryError("Unable to load product categories.");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const categoryNames = ["All", ...categories.map((item) => item.name)];

  let filteredProducts = products.filter((product) => {
    const productName = product.name?.toLowerCase() || "";
    const productCategory = product.category?.toLowerCase() || "";
    const searchValue = search.toLowerCase();

    const matchesSearch =
      productName.includes(searchValue) ||
      productCategory.includes(searchValue);

    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  const toggleWishlist = (product) => {
    if (isWishlisted(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = (product) => {
    if (product.stock <= 0) {
      alert("Sorry, this product is currently out of stock.");
      return;
    }

    addToCart(product, 1);

    alert(`${product.name} added to cart successfully!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
          <p className="mb-3 text-sm font-semibold text-blue-600">
            OUR COLLECTION
          </p>

          <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
            Explore All Products
          </h1>

          <p className="mt-3 text-gray-500">
            Discover products you'll love at prices you'll enjoy.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row">
          <div className="flex flex-wrap gap-2">
            {categoryNames.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                  category === item
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-600 hover:text-blue-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center rounded-lg border border-gray-200 bg-white px-4 sm:w-64">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ml-2 w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>

            <div className="flex items-center rounded-lg border border-gray-200 bg-white px-4">
              <SlidersHorizontal size={17} className="text-gray-500" />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-transparent px-2 py-3 text-sm text-gray-600 outline-none"
              >
                <option value="default">Default Sorting</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {categoryError && (
          <p className="mb-5 text-sm text-red-500">{categoryError}</p>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />

            <p className="mt-5 text-sm font-medium text-gray-500">
              Loading products...
            </p>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <PackageSearch size={48} className="mx-auto text-red-400" />

            <h3 className="mt-4 text-xl font-semibold text-gray-800">
              Something Went Wrong
            </h3>

            <p className="mt-2 text-gray-500">{error}</p>

            <button
              onClick={fetchProducts}
              className="mt-5 rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-500">
              Showing {filteredProducts.length} of {products.length} products
            </p>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => {
                  const wishlisted = isWishlisted(product.id);

                  const discount =
                    product.oldPrice && product.oldPrice > product.price
                      ? Math.round(
                          ((product.oldPrice - product.price) /
                            product.oldPrice) *
                            100,
                        )
                      : 0;

                  return (
                    <div
                      key={product.id}
                      className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:shadow-lg"
                    >
                      <div className="relative h-64 overflow-hidden bg-gray-100">
                        <img
                          onClick={() => navigate(`/products/${product.id}`)}
                          src={product.image || "/placeholder.png"}
                          alt={product.name}
                          className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                        />

                        {discount > 0 && (
                          <span className="absolute top-4 left-4 rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                            {discount}% OFF
                          </span>
                        )}

                        {product.stock <= 0 && (
                          <span className="absolute bottom-4 left-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
                            Out of Stock
                          </span>
                        )}

                        <button
                          onClick={() => toggleWishlist(product)}
                          aria-label="Toggle wishlist"
                          className={`absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow transition ${
                            wishlisted
                              ? "text-red-500"
                              : "text-gray-700 hover:text-red-500"
                          }`}
                        >
                          <Heart
                            size={18}
                            fill={wishlisted ? "currentColor" : "none"}
                          />
                        </button>
                      </div>

                      <div className="p-5">
                        <p className="mb-2 text-xs font-medium text-blue-600">
                          {product.category}
                        </p>

                        <h3
                          onClick={() => navigate(`/products/${product.id}`)}
                          className="cursor-pointer text-lg font-semibold text-gray-900 transition hover:text-blue-600"
                        >
                          {product.name}
                        </h3>

                        <div className="mt-3 flex items-center gap-1 text-sm">
                          <Star
                            size={15}
                            className="fill-yellow-400 text-yellow-400"
                          />

                          <span className="font-medium text-gray-700">
                            {product.rating.toFixed(1)}
                          </span>

                          <span className="text-gray-400">
                            ({product.reviews})
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xl font-bold text-gray-900">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>

                          {product.oldPrice > product.price && (
                            <span className="text-sm text-gray-400 line-through">
                              ₹{product.oldPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        {product.stock > 0 && product.stock <= 5 && (
                          <p className="mt-2 text-xs font-medium text-orange-600">
                            Only {product.stock} left in stock!
                          </p>
                        )}

                        <button
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stock <= 0}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                          <ShoppingCart size={17} />

                          {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-20 text-center">
                <PackageSearch size={48} className="mx-auto text-gray-400" />

                <h3 className="mt-4 text-xl font-semibold text-gray-800">
                  No Products Found
                </h3>

                <p className="mt-2 text-gray-500">
                  Try searching with a different product name.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                    setSort("default");
                  }}
                  className="mt-5 rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Products;
