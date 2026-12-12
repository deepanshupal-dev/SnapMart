import { useEffect, useState } from "react";

import {
  ShoppingBag,
  Users,
  Package,
  Star,
  ShieldCheck,
  Truck,
  HeartHandshake,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Globe,
  Award,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function About() {
  const navigate = useNavigate();

  const [storeName, setStoreName] = useState("SnapMart");

  // Load Store Settings
  useEffect(() => {
    const updateStoreName = () => {
      try {
        const savedSettings = JSON.parse(
          localStorage.getItem("snapmart-settings") || "{}",
        );

        setStoreName(savedSettings?.storeName?.trim() || "SnapMart");
      } catch (error) {
        console.error("Unable to load store settings:", error);
        setStoreName("SnapMart");
      }
    };

    updateStoreName();

    window.addEventListener("snapmart-data-updated", updateStoreName);
    window.addEventListener("storage", updateStoreName);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateStoreName);
      window.removeEventListener("storage", updateStoreName);
    };
  }, []);

  const features = [
    {
      icon: ShieldCheck,
      title: "Quality You Can Trust",
      description:
        "Every product is carefully selected to deliver quality, reliability, and excellent value.",
    },
    {
      icon: Truck,
      title: "Fast & Reliable Delivery",
      description:
        "We work towards making every order reach your doorstep with a smooth delivery experience.",
    },
    {
      icon: HeartHandshake,
      title: "Customer Comes First",
      description:
        "Your satisfaction matters to us. We aim to make every interaction simple and enjoyable.",
    },
  ];

  const stats = [
    { icon: Users, number: "10K+", label: "Happy Customers" },
    { icon: Package, number: "5K+", label: "Products" },
    { icon: ShoppingBag, number: "20K+", label: "Orders Delivered" },
    { icon: Star, number: "4.8/5", label: "Customer Rating" },
  ];

  const values = [
    "Simple and convenient shopping",
    "Quality products at great value",
    "Customer-focused experience",
    "Continuous improvement and innovation",
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#faf8f4] text-[#302c27]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#30251f]">
        <div className="absolute -right-32 -top-40 h-125 w-125 rounded-full bg-orange-500/15 blur-[100px]" />

        <div className="absolute -bottom-40 -left-32 h-125 w-125 rounded-full bg-amber-500/10 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-2">
          {/* Hero Content */}
          <div className="text-center lg:text-left">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-400/10 px-5 py-2 text-sm font-semibold text-orange-200">
              <Sparkles size={16} />
              ABOUT {storeName.toUpperCase()}
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
              Shopping Made
              <span className="mt-2 block bg-linear-to-r from-orange-300 via-amber-200 to-yellow-100 bg-clip-text text-transparent">
                Simple & Better.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-[#c9bdb3] md:text-lg lg:mx-0">
              Welcome to {storeName}, where discovering great products meets a
              convenient shopping experience. We bring quality, variety, and
              simplicity together in one place.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <button
                onClick={() => navigate("/products")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8794c] px-8 py-4 font-semibold text-white shadow-lg shadow-orange-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#b9673d] sm:w-auto"
              >
                Explore Products
                <ArrowRight size={19} />
              </button>

              <button
                onClick={() => {
                  document.getElementById("our-story")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="w-full rounded-xl border border-white/20 px-8 py-4 font-semibold text-white transition-all duration-300 hover:border-orange-300/50 hover:bg-white/5 sm:w-auto"
              >
                Discover Our Story
              </button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-[#c9bdb3] lg:justify-start">
              {["Quality Products", "Easy Shopping", "Customer First"].map(
                (item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-orange-300" />
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-3xl bg-linear-to-br from-orange-500 to-amber-300 opacity-20 blur-2xl" />

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200"
                alt="Shopping experience"
                className="h-80 w-full rounded-3xl object-cover shadow-2xl md:h-105 lg:h-120"
              />

              <div className="absolute inset-0 rounded-3xl bg-linear-to-t from-[#30251f]/80 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-6 right-6 md:left-8 md:right-8">
                <p className="text-sm font-semibold uppercase tracking-[3px] text-orange-200">
                  Your Shopping Destination
                </p>

                <h3 className="mt-3 text-2xl font-bold text-white md:text-3xl">
                  Discover More. Shop Better.
                </h3>
              </div>

              {/* Floating Store Card */}
              <div className="absolute -right-3 -top-5 rounded-2xl border border-[#eee5d9] bg-[#fffdf8] p-4 shadow-2xl md:-right-5 md:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f6e8dc]">
                    <ShoppingBag className="text-[#ad603b]" size={23} />
                  </div>

                  <div>
                    <p className="text-lg font-bold text-[#30251f]">
                      {storeName}
                    </p>

                    <p className="text-xs text-[#92867b]">
                      Shopping made simple
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid grid-cols-2 gap-4 py-12 md:gap-6 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[#eee8df] bg-white p-5 text-center shadow-lg shadow-[#4a3323]/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl md:p-7"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7e9dd] md:h-14 md:w-14">
                  <Icon size={25} className="text-[#b96c45]" />
                </div>

                <h3 className="text-2xl font-bold text-[#30251f] md:text-3xl">
                  {item.number}
                </h3>

                <p className="mt-2 text-xs text-[#8d8177] md:text-sm">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Story Section */}
      <section
        id="our-story"
        className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
      >
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2 lg:gap-20">
          {/* Story Image */}
          <div className="relative">
            <div className="absolute -left-5 -top-5 h-28 w-28 rounded-3xl border-2 border-[#d7a47f]/40" />

            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
              alt="Our shopping collection"
              className="relative h-80 w-full rounded-3xl object-cover shadow-xl md:h-105"
            />

            <div className="absolute -bottom-6 -right-3 max-w-55 rounded-2xl bg-[#a95f3d] p-6 text-white shadow-xl md:-right-6 md:p-7">
              <Award size={30} className="mb-3 text-orange-200" />

              <h3 className="text-xl font-bold">Built Around You</h3>

              <p className="mt-2 text-sm leading-relaxed text-orange-100">
                Making everyday shopping more convenient.
              </p>
            </div>
          </div>

          {/* Story Content */}
          <div className="pt-5 lg:pt-0">
            <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b36b46]">
              OUR STORY
            </p>

            <h2 className="text-3xl font-bold leading-tight text-[#30251f] md:text-4xl lg:text-5xl">
              More Than Just
              <span className="text-[#b96c45]"> An Online Store.</span>
            </h2>

            <p className="mt-7 leading-relaxed text-[#81766c]">
              {storeName} is built around a simple idea: shopping should be
              convenient, enjoyable, and accessible to everyone. We bring
              different shopping categories together so customers can discover
              products without unnecessary hassle.
            </p>

            <p className="mt-4 leading-relaxed text-[#81766c]">
              From electronics and fashion to shoes and accessories, our goal is
              to create a place where product discovery feels easy and every
              shopping journey feels smooth.
            </p>

            <div className="mt-8 space-y-4">
              {values.map((value) => (
                <div key={value} className="flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f6e8dc]">
                    <CheckCircle2 size={17} className="text-[#ad603b]" />
                  </div>

                  <p className="text-sm font-medium text-[#51463d] md:text-base">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="relative overflow-hidden bg-[#30251f] py-20 md:py-24">
        <div className="absolute -right-20 -top-32 h-100 w-100 rounded-full bg-orange-500/10 blur-3xl" />

        <div className="absolute -bottom-40 -left-20 h-100 w-100 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-300/20 bg-orange-400/10">
              <Globe size={31} className="text-orange-300" />
            </div>

            <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-orange-300">
              WHAT DRIVES US
            </p>

            <h2 className="text-3xl font-bold leading-tight text-white md:text-5xl">
              Our Mission Is To Make
              <span className="text-orange-300"> Shopping Better.</span>
            </h2>

            <p className="mt-7 text-base leading-relaxed text-[#c9bdb3] md:text-lg">
              We aim to build a convenient shopping platform where customers can
              explore products, discover new collections, and enjoy a reliable
              and user-friendly experience. Every improvement starts with one
              simple question: how can we make shopping better for you?
            </p>

            <div className="mx-auto mt-9 h-1 w-20 rounded-full bg-linear-to-r from-orange-400 to-amber-200" />
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b36b46]">
            WHY {storeName.toUpperCase()}
          </p>

          <h2 className="text-3xl font-bold text-[#30251f] md:text-5xl">
            A Better Way To Shop.
          </h2>

          <p className="mt-5 leading-relaxed text-[#81766c]">
            We focus on the things that matter most to make your shopping
            experience simple, convenient, and enjoyable.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-3xl border border-[#eee8df] bg-white p-8 transition-all duration-300 hover:-translate-y-2 hover:border-[#e6c6ae] hover:shadow-2xl hover:shadow-[#9c6545]/10 md:p-9"
              >
                <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f7e9dd] transition-all duration-300 group-hover:bg-[#a95f3d]">
                  <Icon
                    size={29}
                    className="text-[#ad603b] transition-all duration-300 group-hover:text-white"
                  />
                </div>

                <h3 className="text-xl font-bold text-[#30251f]">
                  {feature.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-[#81766c] md:text-base">
                  {feature.description}
                </p>

                <div className="mt-7 h-1 w-10 rounded-full bg-[#c8794c] transition-all duration-300 group-hover:w-20" />
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8 md:pb-28">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#a85f3c] via-[#bd754b] to-[#8f4d32] px-7 py-16 text-center md:rounded-[2.5rem] md:px-16 md:py-20">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />

          <div className="absolute -bottom-32 -left-20 h-100 w-100 rounded-full bg-[#572b1c]/20 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
              <ShoppingBag size={31} className="text-white" />
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[3px] text-orange-100">
              YOUR NEXT SHOPPING JOURNEY STARTS HERE
            </p>

            <h2 className="text-3xl font-bold leading-tight text-white md:text-5xl">
              Ready To Explore {storeName}?
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-orange-100">
              Discover products you'll love, explore exciting collections, and
              enjoy a better shopping experience with us.
            </p>

            <button
              onClick={() => navigate("/products")}
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#fffaf3] px-9 py-4 font-bold text-[#984f30] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white"
            >
              Start Shopping
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
