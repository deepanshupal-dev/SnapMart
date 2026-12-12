import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  Star,
  ShoppingBag,
  Truck,
  ShieldCheck,
} from "lucide-react";

const Hero = () => {
  return (
    <section className="bg-[#f8f6f2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-16 py-12 md:py-16 lg:py-20">
          {/* LEFT CONTENT */}
          <div className="relative z-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-orange-100 text-orange-600 px-4 py-2 rounded-full text-xs font-bold tracking-wider shadow-sm">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
              YOUR EVERYDAY SHOPPING DESTINATION
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-[#171717] leading-[1.08] tracking-tight mt-8">
              Everything You
              <br />
              Love, All in
              <br />
              <span className="text-orange-500">One Place.</span>
            </h1>

            {/* Description */}
            <p className="text-gray-500 text-base md:text-lg leading-relaxed max-w-lg mt-7">
              Discover products that make everyday life better. From stylish
              fashion to smart gadgets, find your favorites and bring home
              something special.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-4 mt-9">
              <Link
                to="/products"
                className="group inline-flex items-center gap-3 bg-orange-500 hover:bg-orange-600 text-white px-7 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-orange-500/20"
              >
                Shop Collection
                <ArrowRight
                  size={19}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>

              <Link
                to="/categories"
                className="group inline-flex items-center gap-2 text-gray-800 hover:text-orange-500 font-semibold transition-colors"
              >
                Explore Categories
                <ArrowUpRight
                  size={18}
                  className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                />
              </Link>
            </div>

            {/* Customer Rating */}
            <div className="flex items-center gap-4 mt-10">
              <div className="flex -space-x-3">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Customer"
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />

                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
                  alt="Customer"
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />

                <img
                  src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&auto=format&fit=crop&q=80"
                  alt="Customer"
                  className="w-10 h-10 rounded-full border-2 border-white object-cover"
                />
              </div>

              <div>
                <div className="flex items-center gap-1 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} fill="currentColor" />
                  ))}
                </div>

                <p className="text-xs text-gray-500 mt-1">
                  Discover your next favorite product
                </p>
              </div>
            </div>

            {/* Trust Features */}
            <div className="grid grid-cols-2 gap-5 mt-10 pt-7 border-t border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm">
                  <Truck size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Easy Shopping
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Explore with ease
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-500 shadow-sm">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Secure Experience
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">Shop confidently</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="relative px-2 sm:px-5 lg:px-0">
            {/* Background Decoration */}
            <div className="absolute -top-12 -right-10 w-64 h-64 bg-orange-200/50 rounded-full blur-3xl" />

            <div className="absolute -bottom-12 -left-10 w-64 h-64 bg-orange-100 rounded-full blur-3xl" />

            {/* Main Image */}
            <div className="relative z-10 h-105 sm:h-125 lg:h-145 rounded-4xl overflow-hidden shadow-2xl shadow-gray-400/20">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=85"
                alt="Modern fashion and lifestyle shopping collection"
                fetchPriority="high"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
              />

              {/* Image Overlay */}
              <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />

              {/* Image Text */}
              <div className="absolute bottom-8 left-7 right-7 text-white">
                <p className="text-xs font-semibold tracking-[0.2em] text-white/80">
                  THE SNAPMART EXPERIENCE
                </p>

                <h2 className="text-3xl sm:text-4xl font-bold mt-3">
                  Find Your Style.
                  <br />
                  Find Your Something.
                </h2>
              </div>
            </div>

            {/* Floating Product Card 1 */}
            <div className="absolute z-20 top-10 -left-3 sm:-left-8 bg-white p-3 rounded-2xl shadow-xl flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80"
                alt="Wireless headphones"
                className="w-14 h-14 rounded-xl object-cover"
              />

              <div className="pr-2">
                <p className="text-xs text-gray-400">Featured Product</p>

                <h3 className="text-sm font-bold text-gray-900 mt-1">
                  Headphones
                </h3>

                <p className="text-xs font-semibold text-orange-500 mt-1">
                  Explore Now
                </p>
              </div>
            </div>

            {/* Floating Product Card 2 */}
            <div className="absolute z-20 bottom-24 -right-2 sm:-right-8 bg-white p-3 rounded-2xl shadow-xl flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&auto=format&fit=crop&q=80"
                alt="Red sneakers"
                className="w-14 h-14 rounded-xl object-cover"
              />

              <div className="pr-2">
                <p className="text-xs text-gray-400">Style Collection</p>

                <h3 className="text-sm font-bold text-gray-900 mt-1">
                  Sneakers
                </h3>

                <p className="text-xs font-semibold text-orange-500 mt-1">
                  Explore Now
                </p>
              </div>
            </div>

            {/* Bottom Floating Label */}
            <div className="absolute z-20 -bottom-5 left-1/2 -translate-x-1/2 bg-[#171717] text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 whitespace-nowrap">
              <ShoppingBag size={20} className="text-orange-400" />

              <div>
                <p className="text-xs text-gray-400">Your next favorite</p>

                <p className="text-sm font-bold">Is waiting for you.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
