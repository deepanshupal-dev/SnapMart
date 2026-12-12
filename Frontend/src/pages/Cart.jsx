import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Tag,
  ShieldCheck,
} from "lucide-react";

import { useCart } from "../context/CartContext";

const Cart = () => {
  // Get Global Cart Data and Functions
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } =
    useCart();

  // Subtotal
  const subtotal = cartTotal;

  // Delivery Charge
  const deliveryCharge = subtotal === 0 || subtotal >= 999 ? 0 : 99;

  // Final Total
  const total = subtotal + deliveryCharge;

  // Increase Quantity
  const increaseQuantity = (item) => {
    updateQuantity(item.id, item.quantity + 1);
  };

  // Decrease Quantity
  const decreaseQuantity = (item) => {
    if (item.quantity === 1) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, item.quantity - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <ShoppingBag size={30} className="text-orange-500" />

            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Shopping Cart
            </h1>
          </div>

          <p className="text-gray-500">
            Review your items before placing your order.
          </p>
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-5 lg:col-span-2">
              {/* Cart Actions */}
              <div className="flex justify-end">
                <button
                  onClick={clearCart}
                  className="text-sm font-semibold text-red-500 transition hover:text-red-600"
                >
                  Clear Cart
                </button>
              </div>

              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-4 sm:flex-row sm:p-6"
                >
                  {/* Product Image */}
                  <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-36 sm:w-36">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Product Information */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
                        {item.category}
                      </p>

                      <h3 className="text-lg font-bold text-gray-900">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-lg font-bold text-gray-800">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {/* Quantity and Remove */}
                    <div className="mt-5 flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="flex items-center rounded-lg border border-gray-200">
                        <button
                          onClick={() => decreaseQuantity(item)}
                          className="rounded-l-lg p-2 transition hover:bg-gray-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="px-4 font-semibold text-gray-800">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => increaseQuantity(item)}
                          className="rounded-r-lg p-2 transition hover:bg-gray-100"
                          aria-label="Increase quantity"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      {/* Remove Product */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="flex items-center gap-2 text-sm font-medium text-red-500 transition hover:text-red-600"
                      >
                        <Trash2 size={17} />
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="sm:min-w-24 sm:text-right">
                    <p className="mb-1 text-xs text-gray-400">Item Total</p>

                    <p className="font-bold text-gray-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))}

              {/* Continue Shopping */}
              <Link
                to="/products"
                className="inline-flex items-center gap-2 pt-3 font-semibold text-orange-500 transition hover:text-orange-600"
              >
                <ArrowLeft size={18} />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 rounded-2xl border border-gray-100 bg-white p-6">
                <h2 className="mb-6 text-xl font-bold text-gray-900">
                  Order Summary
                </h2>

                <div className="space-y-4 border-b border-gray-100 pb-5">
                  {/* Subtotal */}
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>

                    <span className="font-semibold text-gray-900">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Delivery */}
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>

                    <span className="font-semibold text-gray-900">
                      {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
                    </span>
                  </div>

                  {/* Discount */}
                  <div className="flex justify-between text-gray-600">
                    <span>Discount</span>

                    <span className="font-semibold text-green-600">₹0</span>
                  </div>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between py-5">
                  <span className="text-lg font-bold text-gray-900">Total</span>

                  <span className="text-2xl font-bold text-orange-500">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Coupon Information */}
                <div className="mb-5 rounded-xl border border-orange-100 bg-orange-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Tag size={17} className="text-orange-500" />
                    Have a Coupon?
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    Apply your coupon code at checkout and enjoy exciting
                    discounts on your order.
                  </p>
                </div>

                {/* Checkout */}
                <Link
                  to="/checkout"
                  className="block w-full rounded-xl bg-orange-500 py-3.5 text-center font-semibold text-white transition hover:bg-orange-600"
                >
                  Proceed to Checkout
                </Link>

                {/* Secure Shopping */}
                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <ShieldCheck size={17} className="text-green-600" />
                  Secure and encrypted checkout
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Cart */
          <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center sm:p-16">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
              <ShoppingBag size={36} className="text-orange-500" />
            </div>

            <h2 className="mb-3 text-2xl font-bold text-gray-900">
              Your Cart is Empty
            </h2>

            <p className="mx-auto mb-8 max-w-md text-gray-500">
              Looks like you haven't added anything to your cart yet. Explore
              our collection and find something you love.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              <ShoppingBag size={18} />
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
