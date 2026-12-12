import {
  FileText,
  UserCheck,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCcw,
  ShieldCheck,
  AlertCircle,
  Mail,
  Copyright,
  Scale,
  ExternalLink,
  Lock,
} from "lucide-react";

import { Link } from "react-router-dom";

function TermsConditions() {
  const sections = [
    {
      icon: UserCheck,
      title: "1. Account Registration",
      content:
        "Users must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your login credentials and all activities performed through your account. Please notify us if you suspect unauthorized access.",
    },
    {
      icon: ShoppingBag,
      title: "2. Products and Pricing",
      content:
        "We aim to display accurate product descriptions, images, availability, and prices. Product information and prices may change without prior notice. Displayed product images may differ slightly from actual products due to lighting, display settings, or photography.",
    },
    {
      icon: CreditCard,
      title: "3. Payments",
      content:
        "Customers must complete payments using the payment methods available at checkout. Online payments may be processed through third-party payment providers. Cash on Delivery may be available for eligible orders. Orders may be subject to verification before confirmation.",
    },
    {
      icon: Truck,
      title: "4. Shipping and Delivery",
      content:
        "Delivery estimates are provided for guidance and may vary depending on location, product availability, courier services, and unexpected circumstances. Customers are responsible for providing accurate shipping information.",
    },
    {
      icon: RefreshCcw,
      title: "5. Returns and Refunds",
      content:
        "Returns, replacements, and refunds are subject to the applicable return and refund policy. Eligibility, timelines, and conditions may vary depending on the product and circumstances. Customers should review the applicable policy before placing an order.",
    },
    {
      icon: ShieldCheck,
      title: "6. User Responsibilities",
      content:
        "Users agree not to misuse the website, attempt unauthorized access, provide misleading information, upload harmful content, or engage in activities that may harm SnapMart, its services, or other users.",
    },
    {
      icon: AlertCircle,
      title: "7. Order Cancellation",
      content:
        "Orders may be cancelled according to the applicable cancellation policy. SnapMart may also cancel or decline an order in circumstances such as product unavailability, pricing errors, incorrect information, or suspected fraudulent activity, subject to applicable requirements.",
    },
    {
      icon: Copyright,
      title: "8. Intellectual Property",
      content:
        "Website content, branding, logos, graphics, design elements, and other materials may be protected by intellectual property laws. Users may not copy, reproduce, distribute, or commercially use these materials without appropriate permission.",
    },
    {
      icon: Scale,
      title: "9. Limitation of Liability",
      content:
        "SnapMart aims to provide reliable website services but does not guarantee uninterrupted or error-free operation. To the extent permitted by applicable law, SnapMart is not responsible for indirect or consequential losses arising from website use or service interruptions.",
    },
    {
      icon: ExternalLink,
      title: "10. Third-Party Links",
      content:
        "Our website may contain links to third-party websites or services for convenience. SnapMart does not control these external websites and is not responsible for their content, availability, or policies. Users should review their terms before using them.",
    },
    {
      icon: Lock,
      title: "11. Privacy",
      content:
        "Your use of SnapMart is also subject to our Privacy Policy, which explains how personal information may be collected, used, and protected. Please review our Privacy Policy to understand our data practices.",
    },
    {
      icon: FileText,
      title: "12. Changes to These Terms",
      content:
        "We may update these Terms and Conditions when necessary. Updated terms will be published on this page along with the latest revision date. Continued use of the website after changes may be subject to the updated terms.",
    },
    {
      icon: Scale,
      title: "13. Governing Law",
      content:
        "These Terms and Conditions are intended to be interpreted in accordance with applicable laws. Any disputes arising from the use of SnapMart will be handled in accordance with the laws and legal requirements applicable to the business.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fffaf5]">
      {/* Hero Section */}
      <section className="bg-gray-900 text-white py-20 px-5 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText size={32} />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold">Terms & Conditions</h1>

          <p className="text-gray-300 mt-5 text-base md:text-lg">
            Please read these terms carefully before using SnapMart. By using
            our website, you agree to these conditions.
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
            Welcome to SnapMart. These Terms and Conditions govern your access
            to and use of our website and services. By accessing or using
            SnapMart, you agree to follow these terms. If you do not agree with
            these terms, please do not use our services.
          </p>
        </div>
      </section>

      {/* Terms Sections */}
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

          <h2 className="text-2xl md:text-3xl font-bold">Need Help?</h2>

          <p className="text-orange-50 mt-3">
            Contact our support team if you have questions about these terms.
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

export default TermsConditions;
