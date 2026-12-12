import { useNavigate } from "react-router-dom";
import {
  Shirt,
  Laptop,
  Footprints,
  Watch,
  ArrowUpRight,
} from "lucide-react";

const categories = [
  {
    id: 1,
    name: "Fashion",
    description: "Discover the latest fashion trends.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800",
    products: "120+ Products",
  },
  {
    id: 2,
    name: "Electronics",
    description: "Explore gadgets and smart technology.",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
    products: "85+ Products",
  },
  {
    id: 3,
    name: "Shoes",
    description: "Find the perfect pair for every occasion.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    products: "65+ Products",
  },
  {
    id: 4,
    name: "Accessories",
    description: "Complete your look with stylish accessories.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    products: "90+ Products",
  },
];

const icons = [Shirt, Laptop, Footprints, Watch];

function Categories() {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-50 min-h-screen">

      {/* Header */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-14">

          <p className="text-blue-600 font-semibold text-sm mb-3">
            EXPLORE COLLECTIONS
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Shop By Category
          </h1>

          <p className="text-gray-500 mt-3 max-w-xl">
            Explore our carefully selected collections and find
            products that match your style and needs.
          </p>

        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-14">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              All Categories
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Explore our popular shopping categories.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            {categories.length} Categories
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

          {categories.map((category, index) => {
            const Icon = icons[index];

            return (
              <div
                key={category.id}
                onClick={() => navigate("/products")}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 group cursor-pointer hover:shadow-xl transition duration-300"
              >

                {/* Image */}
                <div className="relative h-72 overflow-hidden">

                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />

                  <div className="absolute bottom-5 left-5 text-white">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
                      <Icon size={21} />
                    </div>

                    <h3 className="text-2xl font-bold">
                      {category.name}
                    </h3>
                  </div>

                  <div className="absolute top-5 right-5 bg-white rounded-full p-2 group-hover:bg-blue-600 group-hover:text-white transition">
                    <ArrowUpRight size={19} />
                  </div>

                </div>

                {/* Content */}
                <div className="p-5">

                  <p className="text-gray-500 text-sm">
                    {category.description}
                  </p>

                  <div className="flex justify-between items-center mt-5">

                    <span className="text-blue-600 text-sm font-semibold">
                      {category.products}
                    </span>

                    <span className="text-gray-900 text-sm font-semibold group-hover:text-blue-600 transition">
                      Explore →
                    </span>

                  </div>

                </div>

              </div>
            );
          })}

        </div>

      </section>

    </div>
  );
}

export default Categories;