import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Shirt,
  Laptop,
  Footprints,
  Watch,
  House,
} from "lucide-react";

const categories = [
  {
    name: "Fashion",
    description: "Style that speaks for you.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&auto=format&fit=crop&q=85",
    icon: Shirt,
    label: "STYLE & FASHION",
  },
  {
    name: "Electronics",
    description: "Technology for modern living.",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000&auto=format&fit=crop&q=85",
    icon: Laptop,
    label: "SMART TECHNOLOGY",
  },
  {
    name: "Shoes",
    description: "Find your perfect pair.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=85",
    icon: Footprints,
    label: "FOOTWEAR",
  },
  {
    name: "Watches",
    description: "Make every moment stylish.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=85",
    icon: Watch,
    label: "TIME & STYLE",
  },
  {
    name: "Home & Living",
    description: "Make your space beautiful.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&auto=format&fit=crop&q=85",
    icon: House,
    label: "HOME COLLECTION",
  },
];

const Categories = () => {
  return (
    <section className="bg-white py-20 md:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-orange-500 text-xs sm:text-sm font-bold tracking-[0.2em] uppercase">
              Explore Our Collections
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#171717] mt-4 tracking-tight">
              Shop Your <span className="text-orange-500">Favorites.</span>
            </h2>

            <p className="text-gray-500 mt-4 text-sm sm:text-base max-w-xl leading-relaxed">
              From everyday essentials to statement pieces, explore collections
              made for your lifestyle.
            </p>
          </div>

          <Link
            to="/categories"
            className="group inline-flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-orange-500 transition-colors"
          >
            View All Categories
            <ArrowUpRight
              size={19}
              className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
            />
          </Link>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((category, index) => {
            const Icon = category.icon;

            return (
              <Link
                to="/categories"
                key={category.name}
                className={`group relative h-64 sm:h-80 lg:h-85 rounded-2xl sm:rounded-3xl overflow-hidden ${
                  index < 2 ? "lg:col-span-3" : "lg:col-span-2"
                }`}
              >
                {/* Background Image */}
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/5 group-hover:from-black/90 transition-all duration-500" />

                {/* Top Label */}
                <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
                  <span className="bg-white/15 backdrop-blur-md border border-white/20 text-white text-[9px] sm:text-[10px] font-bold tracking-widest px-3 py-2 rounded-full">
                    {category.label}
                  </span>
                </div>

                {/* Category Content */}
                <div className="absolute bottom-0 left-0 w-full p-4 sm:p-7">
                  {/* Icon */}
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white mb-4 group-hover:bg-orange-500 group-hover:border-orange-500 transition-all duration-300">
                    <Icon size={22} />
                  </div>

                  {/* Name */}
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
                    {category.name}
                  </h3>

                  {/* Description */}
                  <p className="text-white/75 text-xs sm:text-sm mt-2">
                    {category.description}
                  </p>

                  {/* Explore Button */}
                  <div className="flex items-center gap-2 text-orange-300 text-xs sm:text-sm font-bold mt-5 group-hover:gap-4 transition-all duration-300">
                    Explore Collection
                    <ArrowUpRight size={17} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Categories;
