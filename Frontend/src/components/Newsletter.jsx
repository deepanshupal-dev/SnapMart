import { useState } from "react";
import { ArrowRight, Mail, Send, Sparkles } from "lucide-react";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    setMessage("Thank you for subscribing!");
    setEmail("");
  };

  return (
    <section className="px-5 md:px-8 lg:px-12 py-20 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-[#202020] px-7 py-14 md:px-14 md:py-20">
          {/* Background Decorations */}
          <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full bg-orange-500/15 blur-3xl" />

          <div className="absolute -bottom-40 -left-20 w-96 h-96 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-500/15 border border-orange-500/20 text-orange-400 px-4 py-2 rounded-full text-sm font-medium">
                <Sparkles size={16} />
                Stay Connected
              </div>

              <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight mt-6">
                Get the Latest
                <span className="block text-orange-400">Updates & Offers.</span>
              </h2>

              <p className="text-gray-400 leading-relaxed mt-5 max-w-lg">
                Subscribe to our newsletter and stay updated with new arrivals,
                exclusive collections and special offers.
              </p>

              <div className="flex items-center gap-3 mt-8 text-gray-300">
                <div className="w-10 h-10 rounded-full bg-orange-500/15 flex items-center justify-center text-orange-400">
                  <Mail size={19} />
                </div>

                <span className="text-sm">Updates directly in your inbox.</span>
              </div>
            </div>

            {/* Right Subscription Card */}
            <div className="bg-white rounded-3xl p-7 md:p-9 shadow-2xl">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center">
                <Send size={23} />
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mt-6">
                Join Our Newsletter
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Enter your email to receive the latest updates.
              </p>

              <form onSubmit={handleSubscribe} className="mt-7">
                <label
                  htmlFor="newsletter-email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email Address
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setMessage("");
                    }}
                    placeholder="Enter your email"
                    required
                    className="min-w-0 flex-1 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition"
                  />

                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition"
                  >
                    Subscribe
                    <ArrowRight size={17} />
                  </button>
                </div>

                {message && (
                  <p role="status" className="text-sm text-emerald-600 mt-4">
                    {message}
                  </p>
                )}
              </form>

              <p className="text-xs text-gray-400 mt-5">
                By subscribing, you agree to receive updates from SnapMart.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
