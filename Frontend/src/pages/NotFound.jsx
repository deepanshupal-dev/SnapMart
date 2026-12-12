import { Link } from "react-router-dom";
import { Home, ShoppingBag, ArrowLeft } from "lucide-react";

function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#fffaf5] px-5 py-16">
      <div className="max-w-2xl w-full text-center">
        {/* Error Number */}
        <h1 className="text-[120px] md:text-[180px] font-extrabold leading-none text-orange-500">
          404
        </h1>

        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4">
          Oops! Page Not Found
        </h2>

        {/* Description */}
        <p className="text-gray-500 text-base md:text-lg mt-4 max-w-lg mx-auto leading-relaxed">
          The page you're looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-9">
          <Link
            to="/"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-7 py-3.5 rounded-xl font-semibold transition"
          >
            <Home size={19} />
            Back to Home
          </Link>

          <Link
            to="/products"
            className="w-full sm:w-auto flex items-center justify-center gap-2 border border-gray-300 hover:border-orange-500 hover:text-orange-500 text-gray-700 px-7 py-3.5 rounded-xl font-semibold transition"
          >
            <ShoppingBag size={19} />
            Explore Products
          </Link>
        </div>

        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="mt-8 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-500 transition"
        >
          <ArrowLeft size={16} />
          Go Back
        </button>
      </div>
    </div>
  );
}

export default NotFound;
