import { createContext, useContext, useEffect, useState } from "react";

// Create Wishlist Context
const WishlistContext = createContext();

// Custom Hook
export const useWishlist = () => {
  return useContext(WishlistContext);
};

// Wishlist Provider
export function WishlistProvider({ children }) {
  // Load Wishlist from localStorage
  const [wishlistItems, setWishlistItems] = useState(() => {
    const savedWishlist = localStorage.getItem("snapmart-wishlist");

    return savedWishlist ? JSON.parse(savedWishlist) : [];
  });

  // Save Wishlist whenever it changes
  useEffect(() => {
    localStorage.setItem("snapmart-wishlist", JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  // Add Product to Wishlist
  const addToWishlist = (product) => {
    setWishlistItems((prevItems) => {
      const alreadyExists = prevItems.some((item) => item.id === product.id);

      if (alreadyExists) {
        return prevItems;
      }

      return [...prevItems, product];
    });
  };

  // Remove Product from Wishlist
  const removeFromWishlist = (id) => {
    setWishlistItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  // Check if Product is Wishlisted
  const isWishlisted = (id) => {
    return wishlistItems.some((item) => item.id === id);
  };

  // Clear Wishlist
  const clearWishlist = () => {
    setWishlistItems([]);
  };

  // Wishlist Count
  const wishlistCount = wishlistItems.length;

  // Context Values
  const value = {
    wishlistItems,
    wishlistCount,
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
    clearWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
