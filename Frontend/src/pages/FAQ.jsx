import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  ChevronDown,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCw,
  User,
  MessageCircle,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Clock,
  Headphones,
  X,
} from "lucide-react";

function FAQ() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [storeInfo, setStoreInfo] = useState({
    storeName: "SnapMart",
    email: "support@snapmart.com",
  });

  useEffect(() => {
    const loadSettings = () => {
      const savedSettings = JSON.parse(
        localStorage.getItem("snapmart-settings") || "{}",
      );

      setStoreInfo({
        storeName: savedSettings.storeName || "SnapMart",
        email: savedSettings.email || "support@snapmart.com",
      });
    };

    loadSettings();

    window.addEventListener("storage", loadSettings);
    window.addEventListener("snapmart-data-updated", loadSettings);

    return () => {
      window.removeEventListener("storage", loadSettings);
      window.removeEventListener("snapmart-data-updated", loadSettings);
    };
  }, []);

  const categories = [
    { name: "All", icon: HelpCircle },
    { name: "Orders", icon: ShoppingBag },
    { name: "Payments", icon: CreditCard },
    { name: "Shipping", icon: Truck },
    { name: "Returns", icon: RefreshCw },
    { name: "Account", icon: User },
  ];

  const faqs = [
    {
      category: "Orders",
      question: "How can I place an order?",
      answer:
        "Browse our products, select your favourite item, add it to your cart and proceed to checkout. Enter your delivery details and confirm your order.",
    },
    {
      category: "Orders",
      question: "How can I track my order?",
      answer:
        "You can check your order information from your account or contact our support team with your order details for assistance.",
    },
    {
      category: "Orders",
      question: "Can I cancel my order?",
      answer:
        "Order cancellation depends on the current order status. Please contact our support team as soon as possible if you want to cancel an order.",
    },
    {
      category: "Payments",
      question: "Which payment methods are available?",
      answer:
        "Available payment options are displayed during checkout. Please select one of the payment methods shown there.",
    },
    {
      category: "Payments",
      question: "Is online payment secure?",
      answer:
        "Always use the payment options provided through the official checkout process. Never share your OTP, password or banking PIN with anyone.",
    },
    {
      category: "Payments",
      question: "What should I do if payment fails?",
      answer:
        "Check your payment status before trying again. If money has been deducted but your order is not confirmed, contact our support team with the transaction details.",
    },
    {
      category: "Shipping",
      question: "How long does delivery take?",
      answer:
        "Estimated delivery information is displayed during checkout or in your order details. Delivery time may vary depending on your location.",
    },
    {
      category: "Shipping",
      question: "Do you provide free shipping?",
      answer:
        "Shipping charges, if applicable, are displayed during checkout before you confirm your order.",
    },
    {
      category: "Shipping",
      question: "Can I change my delivery address?",
      answer:
        "Please contact our support team immediately if you need to update your delivery address. Changes may not be possible after dispatch.",
    },
    {
      category: "Returns",
      question: "Can I return a product?",
      answer:
        "Return eligibility depends on the product and applicable return policy. Please contact our support team with your order details.",
    },
    {
      category: "Returns",
      question: "How long does a refund take?",
      answer:
        "Refund timelines depend on the payment method and applicable refund process. Our support team can help you with the status.",
    },
    {
      category: "Returns",
      question: "What if I receive a damaged product?",
      answer:
        "Contact our support team with your order details and clear photographs of the damaged product so that we can assist you.",
    },
    {
      category: "Account",
      question: "How can I create an account?",
      answer:
        "Use the registration option available on the website and enter the required details to create your account.",
    },
    {
      category: "Account",
      question: "I forgot my password. What should I do?",
      answer:
        "Use the password recovery option if available on the login page. You can also contact our support team for assistance.",
    },
    {
      category: "Account",
      question: "How can I update my account details?",
      answer:
        "Log in to your account and visit the profile section to update the information available for editing.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "All" || faq.category === activeCategory;

    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setOpenIndex(null);
  };

  return (
    <div className="min-h-screen bg-[#faf9fc] text-[#292333]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#21182d] px-5 pb-28 pt-20 text-white sm:px-8 lg:pb-36 lg:pt-28">
        <div className="absolute -right-32 -top-40 h-125 w-125 rounded-full bg-[#9874bd]/20 blur-[100px]" />
        <div className="absolute -bottom-40 -left-32 h-125 w-125 rounded-full bg-[#69458d]/20 blur-[100px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-[#c8a9e5]/25 bg-white/5 px-5 py-2 text-sm font-medium text-[#ddc5f5]">
            <HelpCircle size={17} />
            We're here to help
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Frequently Asked
            <span className="mt-2 block text-[#c9a8ed]">Questions</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#c8bdcf] sm:text-lg">
            Find answers to common questions about shopping, orders, payments
            and more at {storeInfo.storeName}.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl items-center rounded-2xl border border-white/10 bg-white p-2 shadow-2xl shadow-black/20">
            <Search className="ml-3 shrink-0 text-[#9275aa]" size={22} />

            <input
              type="text"
              placeholder="Search your question here..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOpenIndex(null);
              }}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#292333] outline-none placeholder:text-gray-400 sm:text-base"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mr-2 rounded-lg p-2 text-gray-400 transition hover:bg-purple-50 hover:text-purple-700"
                aria-label="Clear search"
              >
                <X size={19} />
              </button>
            )}
          </div>

          <p className="mt-5 text-sm text-[#b9a9c8]">
            Can't find what you're looking for? We're happy to help.
          </p>
        </div>
      </section>

      {/* Main FAQ Section */}
      <section className="relative px-5 pb-20 sm:px-8">
        <div className="mx-auto -mt-12 max-w-6xl">
          {/* Info Cards */}
          <div className="mb-14 grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: "Quick Answers",
                description: "Find helpful answers without the wait.",
              },
              {
                icon: ShieldCheck,
                title: "Trusted Support",
                description: "Get reliable assistance when you need it.",
              },
              {
                icon: Headphones,
                title: "We're Here",
                description: "Our support team is ready to help.",
              },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-[#eee8f4] bg-white p-6 shadow-lg shadow-[#342044]/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f1e9f8] text-[#8055a5]">
                    <Icon size={23} />
                  </div>

                  <h3 className="text-lg font-bold text-[#30243d]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Heading */}
          <div className="mb-9 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-[#906bb0]">
              Help Center
            </span>

            <h2 className="mt-3 text-3xl font-bold text-[#30243d] sm:text-4xl">
              How can we help you?
            </h2>

            <p className="mt-3 text-gray-500">
              Explore topics or choose a category to find your answer.
            </p>
          </div>

          {/* Categories */}
          <div className="mb-9 flex flex-wrap justify-center gap-3">
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.name;

              return (
                <button
                  key={category.name}
                  onClick={() => handleCategoryChange(category.name)}
                  className={`flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition duration-300 ${
                    isActive
                      ? "border-[#765092] bg-[#765092] text-white shadow-lg shadow-[#765092]/20"
                      : "border-[#e9e1ef] bg-white text-[#675a72] hover:border-[#b99bd0] hover:bg-[#f5eff9]"
                  }`}
                >
                  <Icon size={17} />
                  {category.name}
                </button>
              );
            })}
          </div>

          {/* FAQ List */}
          <div className="mx-auto max-w-4xl space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => {
                const isOpen = openIndex === index;

                return (
                  <div
                    key={faq.question}
                    className={`overflow-hidden rounded-2xl border bg-white transition duration-300 ${
                      isOpen
                        ? "border-[#cbb2df] shadow-lg shadow-[#765092]/10"
                        : "border-[#eee8f3] shadow-sm hover:border-[#d9c9e6]"
                    }`}
                  >
                    <button
                      onClick={() => toggleFAQ(index)}
                      className="flex w-full items-center justify-between gap-5 p-5 text-left sm:p-6"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                            isOpen
                              ? "bg-[#765092] text-white"
                              : "bg-[#f2ebf7] text-[#805ba1]"
                          }`}
                        >
                          <HelpCircle size={19} />
                        </div>

                        <div>
                          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#9878b0]">
                            {faq.category}
                          </span>

                          <h3 className="text-sm font-bold leading-6 text-[#30243d] sm:text-base">
                            {faq.question}
                          </h3>
                        </div>
                      </div>

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-300 ${
                          isOpen
                            ? "rotate-180 bg-[#765092] text-white"
                            : "bg-[#f5f0f8] text-[#765092]"
                        }`}
                      >
                        <ChevronDown size={20} />
                      </div>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="ml-18 border-t border-[#f0eaf4] px-5 pb-6 pt-4 sm:ml-20 sm:px-6">
                          <p className="text-sm leading-7 text-gray-600 sm:text-base">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-3xl border border-dashed border-[#d8c7e5] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f2ebf7] text-[#805ba1]">
                  <Search size={28} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#30243d]">
                  No questions found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try another keyword or explore a different category.
                </p>

                <button
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("All");
                    setOpenIndex(null);
                  }}
                  className="mt-6 rounded-xl bg-[#765092] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#604078]"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Results Count */}
          {filteredFaqs.length > 0 && (
            <p className="mt-6 text-center text-sm text-gray-400">
              Showing {filteredFaqs.length} of {faqs.length} questions
            </p>
          )}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2rem bg-[#2b2038] px-7 py-14 text-center text-white sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#a27ac7]/20 blur-3xl" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#765092]/25 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d7b9f0]">
              <MessageCircle size={30} />
            </div>

            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
              Still have questions?
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-[#c9bdcf]">
              Don't worry! Our support team is always happy to help you. Get in
              touch with us and we'll do our best to assist you.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c8a5e7] px-7 py-3.5 font-bold text-[#30203e] transition hover:bg-[#dfc8f1]"
              >
                Contact Support
                <ArrowRight size={18} />
              </Link>

              <a
                href={`mailto:${storeInfo.email}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Email Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default FAQ;
