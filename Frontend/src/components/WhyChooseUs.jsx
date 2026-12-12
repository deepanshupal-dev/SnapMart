import {
  Truck,
  ShieldCheck,
  Headphones,
  RefreshCcw,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Truck,
    title: "Fast & Free Delivery",
    description:
      "Enjoy convenient delivery on your favourite products right at your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    description: "Shop confidently with a safe and secure shopping experience.",
  },
  {
    icon: RefreshCcw,
    title: "Easy Returns",
    description: "Enjoy a hassle-free return experience with a simple process.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description:
      "Our support team is here to help whenever you need assistance.",
  },
];

function WhyChooseUs() {
  return (
    <section className="px-5 md:px-8 lg:px-12 py-20 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-orange-500 uppercase tracking-widest text-sm font-semibold mb-3">
            The SnapMart Experience
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Shopping Made Better
          </h2>

          <p className="text-gray-500 mt-4 leading-relaxed">
            We believe shopping should be simple, enjoyable and reliable. That's
            why we're focused on making every experience special.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group p-7 rounded-2xl bg-[#faf8f5] border border-transparent hover:border-orange-200 hover:bg-white hover:shadow-xl transition duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-500 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition duration-300">
                  <Icon size={26} />
                </div>

                <h3 className="text-lg font-bold text-gray-900 mt-6">
                  {feature.title}
                </h3>

                <p className="text-sm text-gray-500 leading-relaxed mt-3">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center gap-2 text-orange-500 text-sm font-semibold">
                  <span>SnapMart Promise</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 rounded-2xl bg-[#202020] px-7 py-9 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold text-white">
              Ready to discover more?
            </h3>

            <p className="text-gray-400 mt-2">
              Explore products you'll love, all in one place.
            </p>
          </div>

          <Link
            to="/products"
            className="shrink-0 bg-orange-500 hover:bg-orange-600 text-white px-7 py-3.5 rounded-full font-semibold transition"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
