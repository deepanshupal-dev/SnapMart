import { useEffect, useState } from "react";

import { ArrowRight, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";

import { Link } from "react-router-dom";

const shopLinks = [
  { name: "All Products", path: "/products" },
  { name: "Categories", path: "/categories" },
  { name: "Wishlist", path: "/wishlist" },
  { name: "Cart", path: "/cart" },
];

const supportLinks = [
  { name: "About Us", path: "/about" },
  { name: "Contact Us", path: "/contact" },
  { name: "FAQs", path: "/faq" },
  { name: "Track Order", path: "/track-order" },
  { name: "Return Policy", path: "/return-policy" },
];

const legalLinks = [
  { name: "Privacy Policy", path: "/privacy-policy" },
  { name: "Terms & Conditions", path: "/terms-conditions" },
];

const defaultStoreInfo = {
  storeName: "SnapMart",
  storeEmail: "support@snapmart.com",
  storePhone: "9876543210",
  storeAddress: "India",
};

function Footer() {
  const [storeInfo, setStoreInfo] = useState(defaultStoreInfo);

  // Load store information from LocalStorage
  useEffect(() => {
    const updateStoreInfo = () => {
      try {
        const savedSettings = localStorage.getItem("snapmart-settings");

        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings);

          setStoreInfo({
            ...defaultStoreInfo,
            ...parsedSettings,
          });
        } else {
          setStoreInfo(defaultStoreInfo);
        }
      } catch (error) {
        console.error("Error loading footer settings:", error);
      }
    };

    updateStoreInfo();

    window.addEventListener("snapmart-data-updated", updateStoreInfo);
    window.addEventListener("storage", updateStoreInfo);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateStoreInfo);
      window.removeEventListener("storage", updateStoreInfo);
    };
  }, []);

  return (
    <footer className="bg-[#171717] text-white">
      {/* Top Section */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-5">
          <div>
            <h3 className="text-xl md:text-2xl font-bold">
              Stay Connected with {storeInfo.storeName}
            </h3>

            <p className="text-gray-400 text-sm mt-2">
              Discover new products and exciting collections.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 px-6 py-3 rounded-full font-semibold transition"
          >
            Explore Store
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Information */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center">
                <ShoppingBag size={24} />
              </div>

              <span className="text-2xl font-bold tracking-tight">
                {storeInfo.storeName}
              </span>
            </Link>

            <p className="text-gray-400 leading-relaxed mt-6 max-w-sm">
              Your everyday shopping destination. Discover quality products,
              explore exciting collections and enjoy a convenient shopping
              experience with {storeInfo.storeName}.
            </p>

            {/* Contact Information */}
            <div className="space-y-4 mt-7">
              <div className="flex items-center gap-3 text-gray-400 text-sm">
                <Mail size={17} className="text-orange-500 shrink-0" />
                {storeInfo.storeEmail}
              </div>

              <div className="flex items-center gap-3 text-gray-400 text-sm">
                <Phone size={17} className="text-orange-500 shrink-0" />
                +91 {storeInfo.storePhone}
              </div>

              <div className="flex items-center gap-3 text-gray-400 text-sm">
                <MapPin size={17} className="text-orange-500 shrink-0" />
                {storeInfo.storeAddress || "India"}
              </div>
            </div>

            {/* Social Media */}
            <div className="flex items-center gap-3 mt-8">
              <a
                href="#"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-orange-500 flex items-center justify-center font-bold transition"
              >
                f
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-orange-500 flex items-center justify-center text-xl transition"
              >
                ◎
              </a>

              <a
                href="#"
                aria-label="X"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-orange-500 flex items-center justify-center font-bold transition"
              >
                X
              </a>

              <a
                href="#"
                aria-label="YouTube"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-orange-500 flex items-center justify-center text-sm transition"
              >
                ▶
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-lg font-bold mb-6">Shop</h3>

            <ul className="space-y-4">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-orange-400 transition text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-bold mb-6">Support</h3>

            <ul className="space-y-4">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-orange-400 transition text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="text-lg font-bold mb-6">Information</h3>

            <ul className="space-y-4">
              {legalLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-orange-400 transition text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm text-center">
            © {new Date().getFullYear()} {storeInfo.storeName}. All rights
            reserved.
          </p>

          <p className="text-gray-500 text-sm">
            Made with ❤️ for better shopping.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
