import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Aarav Sharma",
    role: "Verified Customer",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=85",
    review:
      "Amazing shopping experience! The product quality was excellent and everything looked exactly like the pictures.",
    rating: 5,
  },
  {
    id: 2,
    name: "Priya Verma",
    role: "Verified Customer",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=85",
    review:
      "I loved the collection. The website is easy to use and I found exactly what I was looking for.",
    rating: 5,
  },
  {
    id: 3,
    name: "Rahul Mehta",
    role: "Verified Customer",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=85",
    review:
      "Great variety of products with a smooth shopping experience. Definitely looking forward to shopping again.",
    rating: 5,
  },
];

function Testimonials() {
  return (
    <section className="px-5 md:px-8 lg:px-12 py-20 bg-[#faf8f5]">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-orange-500 uppercase tracking-widest text-sm font-semibold mb-3">
            Customer Stories
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            What Our Customers Say
          </h2>

          <p className="text-gray-500 mt-4 leading-relaxed">
            Every shopping experience matters to us. Here's what our customers
            have to say.
          </p>
        </div>

        {/* Rating Summary */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={20}
                className="fill-yellow-400 text-yellow-400"
              />
            ))}
          </div>

          <p className="text-gray-700 font-semibold">Loved by shoppers</p>
        </div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-7 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition duration-300"
            >
              {/* Quote Icon */}
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center">
                  <Quote size={24} />
                </div>

                <div className="flex items-center gap-1">
                  {[...Array(item.rating)].map((_, index) => (
                    <Star
                      key={index}
                      size={15}
                      className="fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
              </div>

              {/* Review */}
              <p className="text-gray-600 leading-relaxed mt-7 min-h-28">
                "{item.review}"
              </p>

              {/* Customer */}
              <div className="flex items-center gap-4 mt-7 pt-6 border-t border-gray-100">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-12 h-12 rounded-full object-cover"
                />

                <div>
                  <h3 className="font-bold text-gray-900">{item.name}</h3>

                  <p className="text-xs text-gray-400 mt-1">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
