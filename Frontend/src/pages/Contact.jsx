import { useEffect, useState } from "react";

import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  MessageSquare,
} from "lucide-react";

const defaultSettings = {
  storeName: "SnapMart",
  email: "support@snapmart.com",
  phone: "+91 98765 43210",
  address: "Gurgaon, Haryana, India",
};

const Contact = () => {
  const [storeInfo, setStoreInfo] = useState(defaultSettings);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  // Load Store Settings
  useEffect(() => {
    const updateStoreInfo = () => {
      try {
        const savedSettings = JSON.parse(
          localStorage.getItem("snapmart-settings") || "{}",
        );

        setStoreInfo({
          ...defaultSettings,
          ...(savedSettings || {}),
        });
      } catch (error) {
        console.error("Unable to load store settings:", error);
        setStoreInfo(defaultSettings);
      }
    };

    updateStoreInfo();

    window.addEventListener("snapmart-data-updated", updateStoreInfo);
    window.addEventListener("storage", updateStoreInfo);

    return () => {
      window.removeEventListener("snapmart-data-updated", updateStoreInfo);
      window.removeEventListener("storage", updateStoreInfo);
    };
  }, []);

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      detail: storeInfo.email,
      description: "Send us your queries anytime.",
      link: `mailto:${storeInfo.email}`,
    },
    {
      icon: Phone,
      title: "Call Us",
      detail: storeInfo.phone,
      description: "We're happy to assist you.",
      link: `tel:${storeInfo.phone}`,
    },
    {
      icon: MapPin,
      title: "Our Location",
      detail: storeInfo.address,
      description: "Find us and get in touch.",
      link: null,
    },
    {
      icon: Clock,
      title: "Working Hours",
      detail: "9:00 AM - 6:00 PM",
      description: "Monday to Saturday",
      link: null,
    },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Save Contact Message
  const handleSubmit = (e) => {
    e.preventDefault();

    try {
      const existingMessages = JSON.parse(
        localStorage.getItem("snapmart-contact-messages") || "[]",
      );

      const newMessage = {
        id: Date.now(),
        ...formData,
        createdAt: new Date().toISOString(),
        status: "New",
      };

      localStorage.setItem(
        "snapmart-contact-messages",
        JSON.stringify([newMessage, ...existingMessages]),
      );

      window.dispatchEvent(new Event("snapmart-data-updated"));

      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Unable to save contact message:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#252d27]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#172b23]">
        <div className="absolute -right-32 -top-40 h-125 w-125 rounded-full bg-emerald-500/15 blur-[100px]" />

        <div className="absolute -bottom-40 -left-32 h-125 w-125 rounded-full bg-lime-500/10 blur-[100px]" />

        <div className="absolute right-10 top-10 hidden h-64 w-64 rounded-full border border-white/5 lg:block" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center md:px-8 md:py-28">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-5 py-2 text-sm font-semibold text-emerald-200">
            <Sparkles size={16} />
            WE'RE HERE TO HELP
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Let's Start a
            <span className="mt-2 block bg-linear-to-r from-emerald-300 via-lime-200 to-emerald-100 bg-clip-text text-transparent">
              Conversation.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[#c0cec4] md:text-lg">
            Have a question, suggestion, or need assistance? The{" "}
            {storeInfo.storeName} team is here to help make your shopping
            experience better.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-[#c0cec4]">
            {["Customer Support", "Quick Assistance", "We're Here For You"].map(
              (item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-400" />
                  {item}
                </div>
              ),
            )}
          </div>

          <div className="mx-auto mt-12 h-1 w-24 rounded-full bg-linear-to-r from-emerald-400 to-lime-300" />
        </div>
      </section>

      {/* Contact Information */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#668b66]">
            GET IN TOUCH
          </p>

          <h2 className="text-3xl font-bold text-[#25382c] md:text-4xl">
            We'd Love to Hear From You
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#777e76]">
            Choose your preferred way to connect with our team. We're always
            happy to help.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((item) => {
            const Icon = item.icon;

            const content = (
              <>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8efe5] transition-all duration-300 group-hover:bg-[#315d43]">
                  <Icon
                    size={25}
                    className="text-[#315d43] transition-all duration-300 group-hover:text-white"
                  />
                </div>

                <h3 className="mb-3 text-lg font-bold text-[#283a2e]">
                  {item.title}
                </h3>

                <p className="wrap-break-word text-sm font-semibold tracking-wide text-[#497a56]">
                  {item.detail || "Not available"}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#858b83]">
                  {item.description}
                </p>

                {item.link && (
                  <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#315d43] opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    Connect with us
                    <ArrowRight size={16} />
                  </div>
                )}
              </>
            );

            return item.link ? (
              <a
                key={item.title}
                href={item.link}
                className="group rounded-2xl border border-[#eaece5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#c9d9c7] hover:shadow-xl hover:shadow-[#315d43]/10"
              >
                {content}
              </a>
            ) : (
              <div
                key={item.title}
                className="group rounded-2xl border border-[#eaece5] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#c9d9c7] hover:shadow-xl hover:shadow-[#315d43]/10"
              >
                {content}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="bg-[#f0f1e9] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-2 lg:gap-20">
            {/* Left Content */}
            <div className="pt-4">
              <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#dce8d8]">
                <Headphones size={31} className="text-[#315d43]" />
              </div>

              <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#668b66]">
                CONTACT OUR TEAM
              </p>

              <h2 className="text-3xl font-bold leading-tight text-[#25382c] md:text-5xl">
                We're Just a
                <span className="text-[#477a52]"> Message Away.</span>
              </h2>

              <p className="mt-7 max-w-lg leading-relaxed text-[#747c72]">
                Whether you have a question about an order, need help with a
                product, or want to share feedback, we'd love to hear from you.
              </p>

              {/* Support Benefits */}
              <div className="mt-10 space-y-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8e9df] bg-white shadow-sm">
                    <MessageCircle size={22} className="text-[#477a52]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#283a2e]">
                      We're Here to Listen
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#747c72]">
                      Your feedback helps us improve our products and shopping
                      experience.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8e9df] bg-white shadow-sm">
                    <ShieldCheck size={22} className="text-[#477a52]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#283a2e]">
                      Customer Comes First
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#747c72]">
                      We focus on providing a helpful and reliable customer
                      experience.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8e9df] bg-white shadow-sm">
                    <Clock size={22} className="text-[#477a52]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#283a2e]">Support Hours</h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#747c72]">
                      Monday to Saturday, 9:00 AM - 6:00 PM.
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Email */}
              <div className="mt-10 flex items-center gap-4 rounded-2xl border border-[#e5e8dc] bg-white p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8efe5]">
                  <Mail size={22} className="text-[#315d43]" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#858b83]">
                    Prefer Email?
                  </p>

                  <a
                    href={`mailto:${storeInfo.email}`}
                    className="wrap-break-word font-semibold text-[#283a2e] transition hover:text-[#477a52]"
                  >
                    {storeInfo.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-3xl border border-[#e8e9df] bg-white p-6 shadow-xl shadow-[#263d2d]/5 sm:p-9">
              {submitted ? (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#e7f2e6]">
                    <CheckCircle2 size={42} className="text-[#438052]" />
                  </div>

                  <h2 className="text-2xl font-bold text-[#283a2e] md:text-3xl">
                    Message Received!
                  </h2>

                  <p className="mx-auto mt-4 max-w-sm leading-relaxed text-[#777e76]">
                    Thank you for contacting {storeInfo.storeName}. Your message
                    has been saved successfully.
                  </p>

                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#315d43] px-7 py-3.5 font-semibold text-white shadow-lg shadow-[#315d43]/15 transition hover:-translate-y-1 hover:bg-[#244b35]"
                  >
                    Send Another Message
                    <ArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-8">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8efe5]">
                      <MessageSquare size={23} className="text-[#315d43]" />
                    </div>

                    <h2 className="text-2xl font-bold text-[#283a2e]">
                      Send Us a Message
                    </h2>

                    <p className="mt-2 text-sm text-[#858b83]">
                      Fill in the details below and share your query.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name and Email */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#465349]">
                          Full Name
                        </label>

                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your name"
                          required
                          maxLength={100}
                          className="w-full rounded-xl border border-[#e2e7de] bg-[#fcfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#59866a] focus:ring-4 focus:ring-[#e8f1e7]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#465349]">
                          Email Address
                        </label>

                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter your email"
                          required
                          maxLength={150}
                          className="w-full rounded-xl border border-[#e2e7de] bg-[#fcfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#59866a] focus:ring-4 focus:ring-[#e8f1e7]"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#465349]">
                        Phone Number
                      </label>

                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter 10 digit phone number"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        required
                        className="w-full rounded-xl border border-[#e2e7de] bg-[#fcfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#59866a] focus:ring-4 focus:ring-[#e8f1e7]"
                      />
                    </div>

                    {/* Subject */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#465349]">
                        Subject
                      </label>

                      <select
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-[#e2e7de] bg-[#fcfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#59866a] focus:ring-4 focus:ring-[#e8f1e7]"
                      >
                        <option value="">Select a subject</option>
                        <option value="Order Related">Order Related</option>
                        <option value="Product Inquiry">Product Inquiry</option>
                        <option value="Payment Issue">Payment Issue</option>
                        <option value="Return and Refund">
                          Return & Refund
                        </option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#465349]">
                        Your Message
                      </label>

                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us how we can help..."
                        rows={5}
                        required
                        minLength={10}
                        maxLength={2000}
                        className="w-full resize-none rounded-xl border border-[#e2e7de] bg-[#fcfcfa] px-4 py-3.5 text-sm outline-none transition focus:border-[#59866a] focus:ring-4 focus:ring-[#e8f1e7]"
                      />
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#315d43] py-4 font-semibold text-white shadow-lg shadow-[#315d43]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#244b35] hover:shadow-xl"
                    >
                      Send Message
                      <Send size={18} />
                    </button>

                    <p className="text-center text-xs text-[#a0a69e]">
                      Thank you for getting in touch with {storeInfo.storeName}.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
