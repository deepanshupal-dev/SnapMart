import {
  RefreshCcw,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  CreditCard,
  AlertCircle,
  ShieldCheck,
  Mail,
} from "lucide-react";

import { Link } from "react-router-dom";

function ReturnPolicy() {
  const sections = [
    {
      icon: CheckCircle,
      title: "1. Return Eligibility",
      content:
        "Products may be eligible for return if they are unused, undamaged, and returned in their original packaging with all accessories and tags. Return requests must be submitted within the applicable return period.",
    },
    {
      icon: XCircle,
      title: "2. Non-Returnable Products",
      content:
        "Certain products may not be eligible for return due to hygiene, safety, personal-use, or product-specific restrictions. Products marked as non-returnable will be subject to their displayed conditions.",
    },
    {
      icon: Package,
      title: "3. Return Request Process",
      content:
        "To request a return, contact our support team with your order ID, product details, and reason for return. Our team will review your request and share the next steps if the return is approved.",
    },
    {
      icon: AlertCircle,
      title: "4. Damaged or Incorrect Products",
      content:
        "If you receive a damaged, defective, or incorrect product, please contact our support team as soon as possible. Supporting photographs or other relevant details may be requested to verify the issue.",
    },
    {
      icon: CreditCard,
      title: "5. Refund Process",
      content:
        "Once a returned product is received and inspected, eligible refunds will be processed using an appropriate refund method. The final refund amount will depend on the order details and applicable refund conditions.",
    },
    {
      icon: Clock,
      title: "6. Refund Timeline",
      content:
        "Refund processing times may vary depending on the payment method, bank, and payment provider. Once a refund is initiated, the time taken for the amount to appear in your account may depend on your financial institution.",
    },
    {
      icon: Truck,
      title: "7. Return Shipping",
      content:
        "Return shipping arrangements and applicable charges will be communicated during the return approval process. Responsibility for return shipping costs may depend on the reason for the return and applicable policies.",
    },
    {
      icon: RefreshCcw,
      title: "8. Replacement Policy",
      content:
        "Replacement requests may be considered for eligible damaged, defective, or incorrect products, subject to product availability and verification. If a replacement is unavailable, an eligible refund may be offered.",
    },
    {
      icon: XCircle,
      title: "9. Order Cancellation",
      content:
        "Cancellation requests may be accepted before an order is processed or shipped. Once an order has been dispatched, cancellation may no longer be possible and the applicable return process may apply.",
    },
    {
      icon: ShieldCheck,
      title: "10. Policy Changes",
      content:
        "SnapMart may update this Return and Refund Policy when necessary. Any changes will be published on this page. Customers should review the latest policy before submitting a return or refund request.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fffaf5]">
      {/* Hero Section */}
      <section className="bg-gray-900 text-white py-20 px-5 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RefreshCcw size={32} />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold">
            Return & Refund Policy
          </h1>

          <p className="text-gray-300 mt-5 text-base md:text-lg">
            Your satisfaction matters to us. Learn about our return,
            replacement, and refund process.
          </p>

          <p className="text-gray-400 text-sm mt-5">
            Last Updated: November 2026
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="max-w-5xl mx-auto px-5 py-14">
        <div className="bg-white rounded-2xl p-7 md:p-10 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Introduction
          </h2>

          <p className="text-gray-600 leading-8">
            At SnapMart, we want you to have a smooth and satisfying shopping
            experience. This Return and Refund Policy explains the conditions
            and process for requesting product returns, replacements, and
            refunds. Please review this policy carefully before placing an
            order.
          </p>
        </div>
      </section>

      {/* Policy Highlights */}
      <section className="max-w-5xl mx-auto px-5 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Package size={25} />
            </div>

            <h3 className="font-bold text-gray-900">Easy Return Requests</h3>

            <p className="text-sm text-gray-500 mt-2">
              Contact our support team to request a return.
            </p>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <RefreshCcw size={25} />
            </div>

            <h3 className="font-bold text-gray-900">Eligible Replacements</h3>

            <p className="text-sm text-gray-500 mt-2">
              Replacement options for qualifying products.
            </p>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
            <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <CreditCard size={25} />
            </div>

            <h3 className="font-bold text-gray-900">Refund Assistance</h3>

            <p className="text-sm text-gray-500 mt-2">
              Support throughout the eligible refund process.
            </p>
          </div>
        </div>
      </section>

      {/* Policy Sections */}
      <section className="max-w-5xl mx-auto px-5 pb-16">
        <div className="space-y-5">
          {sections.map((section, index) => {
            const Icon = section.icon;

            return (
              <div
                key={index}
                className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-md transition duration-300"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center shrink-0">
                    <Icon size={24} />
                  </div>

                  <h2 className="text-xl font-bold text-gray-900">
                    {section.title}
                  </h2>
                </div>

                <p className="text-gray-600 leading-8">{section.content}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-5xl mx-auto px-5 pb-16">
        <div className="bg-orange-500 rounded-2xl p-8 md:p-10 text-white text-center">
          <Mail size={35} className="mx-auto mb-4" />

          <h2 className="text-2xl md:text-3xl font-bold">
            Need Help With a Return?
          </h2>

          <p className="text-orange-50 mt-3">
            Our support team is here to help you with return, replacement, and
            refund-related questions.
          </p>

          <Link
            to="/contact"
            className="inline-flex items-center justify-center mt-7 bg-white text-orange-600 px-7 py-3 rounded-xl font-semibold hover:bg-gray-100 transition"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}

export default ReturnPolicy;
