import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

function SpecialCollection() {
  return (
    <section className="px-5 md:px-8 lg:px-12 py-16">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl bg-[#f3eee7]">
          {/* Image */}
          <div className="relative min-h-90 lg:min-h-120 overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85"
              alt="Premium fashion collection"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
            />

            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
              <Sparkles size={16} className="text-orange-500" />
              <span className="text-sm font-semibold text-gray-900">
                Curated Collection
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col justify-center px-7 py-14 md:px-12 lg:px-16">
            <p className="text-orange-500 uppercase tracking-widest text-sm font-semibold mb-5">
              Discover Something Special
            </p>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              The Art of
              <span className="block text-orange-500">Everyday Living.</span>
            </h2>

            <p className="text-gray-600 leading-relaxed mt-6 max-w-md">
              Explore a thoughtfully selected range of products that bring
              together style, quality and everyday comfort. Find something that
              feels just right for you.
            </p>

            {/* Features */}
            <div className="grid grid-cols-2 gap-5 mt-9 border-y border-gray-300 py-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">100%</h3>
                <p className="text-sm text-gray-500 mt-1">Quality Focused</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">Unique</h3>
                <p className="text-sm text-gray-500 mt-1">Curated Picks</p>
              </div>
            </div>

            {/* Button */}
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-3 w-fit mt-9 bg-gray-900 hover:bg-orange-500 text-white px-8 py-4 rounded-full font-semibold transition duration-300"
            >
              Explore Collection
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpecialCollection;
