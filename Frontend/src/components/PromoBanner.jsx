import { ArrowRight, Sparkles, Tag } from "lucide-react";
import { Link } from "react-router-dom";

function PromoBanner() {
  return (
    <section className="px-5 md:px-8 lg:px-12 py-16">
      <div className="relative max-w-7xl mx-auto overflow-hidden rounded-3xl bg-[#202020]">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=85"
            alt="Fashion collection"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-black/20" />
        </div>

        {/* Content */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 items-center gap-10 px-7 py-14 md:px-14 md:py-20">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 border border-orange-400/30 px-4 py-2 text-orange-300 text-sm font-medium mb-6">
              <Sparkles size={16} />
              Limited Time Offer
            </div>

            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Upgrade Your
              <span className="block text-orange-400">Everyday Style.</span>
            </h2>

            <p className="mt-5 text-gray-300 text-base md:text-lg leading-relaxed">
              Discover amazing products, explore new collections and enjoy
              exclusive deals on your favourite picks.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-7 py-3.5 rounded-full font-semibold transition"
              >
                Shop Now
                <ArrowRight size={18} />
              </Link>

              <div className="flex items-center gap-2 text-white">
                <Tag size={19} className="text-orange-400" />
                <span className="text-sm font-medium">
                  Exclusive Collection
                </span>
              </div>
            </div>
          </div>

          {/* Offer Card */}
          <div className="hidden lg:flex justify-end">
            <div className="w-72 rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md p-8 text-center text-white shadow-2xl">
              <p className="text-sm font-medium text-orange-300 uppercase tracking-widest">
                Special Offer
              </p>

              <h3 className="text-7xl font-extrabold mt-4">
                30<span className="text-orange-400">%</span>
              </h3>

              <p className="text-xl font-semibold mt-2">OFF</p>

              <div className="w-16 h-1 bg-orange-500 rounded-full mx-auto my-6" />

              <p className="text-sm text-gray-200">
                Discover your favourites at amazing prices.
              </p>

              <Link
                to="/products"
                className="block mt-7 bg-white text-gray-900 hover:bg-orange-500 hover:text-white rounded-full py-3 font-semibold transition"
              >
                Explore Deals
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
