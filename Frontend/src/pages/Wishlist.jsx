import { Link } from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Star,
  HeartOff,
} from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

function Wishlist() {
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();

  const { addToCart } = useCart();

  // Add Product to Cart
  const handleAddToCart = (product) => {
    addToCart(product, 1);
    alert(`${product.name} added to cart successfully!`);
  };

  return (
    <section className="min-h-screen bg-gray-50 px-5 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-500">
              Your Favourite Collection
            </p>

            <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900 sm:text-4xl">
              My Wishlist
              <Heart className="fill-red-500 text-red-500" size={30} />
            </h1>

            <p className="mt-3 text-gray-500">
              All your favourite products in one place.
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              onClick={clearWishlist}
              className="flex items-center gap-2 text-sm font-semibold text-red-500 transition hover:text-red-700"
            >
              <Trash2 size={17} />
              Clear Wishlist
            </button>
          )}
        </div>

        {/* Empty Wishlist */}
        {wishlistItems.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-5 py-20 text-center shadow-sm">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
              <HeartOff size={38} className="text-orange-500" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Your Wishlist is Empty!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-gray-500">
              You haven't saved any products yet. Explore our collection and add
              your favourite products here.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 font-semibold text-white transition hover:bg-orange-600"
            >
              Explore Products
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <>
            {/* Wishlist Count */}
            <p className="mb-6 text-sm font-medium text-gray-500">
              {wishlistItems.length}{" "}
              {wishlistItems.length === 1 ? "Product" : "Products"} Saved
            </p>

            {/* Products Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistItems.map((product) => (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Product Image */}
                  <div className="relative aspect-4/5 overflow-hidden bg-gray-100">
                    <Link to={`/products/${product.id}`}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    </Link>

                    {/* Remove Wishlist */}
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {/* Product Details */}
                  <div className="p-5">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                      {product.category}
                    </p>

                    <Link to={`/products/${product.id}`}>
                      <h3 className="line-clamp-2 min-h-12 font-semibold text-gray-900 transition hover:text-orange-500">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Rating */}
                    {product.rating && (
                      <div className="mt-3 flex items-center gap-1">
                        <Star
                          size={15}
                          className="fill-yellow-400 text-yellow-400"
                        />

                        <span className="text-sm font-semibold text-gray-700">
                          {product.rating}
                        </span>

                        <span className="text-xs text-gray-400">
                          ({product.reviews || 0} reviews)
                        </span>
                      </div>
                    )}

                    {/* Price */}
                    <div className="mt-4 flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>

                      {product.oldPrice && (
                        <span className="text-sm text-gray-400 line-through">
                          ₹{product.oldPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    {/* Add To Cart */}
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
                    >
                      <ShoppingBag size={17} />
                      Add to Cart
                    </button>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="mt-3 w-full py-2 text-sm font-medium text-red-500 transition hover:text-red-700"
                    >
                      Remove from Wishlist
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Wishlist;
