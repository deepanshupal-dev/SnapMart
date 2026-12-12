import {
  ShieldCheck,
  Lock,
  Database,
  Cookie,
  Mail,
  Share2,
  Clock,
  Users,
  RefreshCw,
  Eye,
} from "lucide-react";

import { Link } from "react-router-dom";

function PrivacyPolicy() {
  const sections = [
    {
      icon: Database,
      title: "1. Information We Collect",
      content:
        "When you use SnapMart, we may collect information such as your name, email address, phone number, shipping address, and order details. This information helps us provide a smooth and personalized shopping experience.",
    },
    {
      icon: ShieldCheck,
      title: "2. How We Use Your Information",
      content:
        "We may use your information to process orders, manage your account, provide customer support, send order updates, improve our website, and enhance your overall shopping experience.",
    },
    {
      icon: Lock,
      title: "3. Data Protection and Security",
      content:
        "We aim to protect personal information through reasonable security measures designed to prevent unauthorized access, misuse, alteration, or disclosure. However, no method of electronic storage or internet transmission can be guaranteed to be completely secure.",
    },
    {
      icon: Cookie,
      title: "4. Cookies and Tracking Technologies",
      content:
        "SnapMart may use cookies and similar technologies to improve website functionality, remember user preferences, maintain shopping-related information, and understand how visitors interact with our website.",
    },
    {
      icon: Share2,
      title: "5. Information Sharing",
      content:
        "We do not intend to sell your personal information. Where necessary, information may be shared with service providers involved in payment processing, order delivery, website hosting, analytics, or customer support.",
    },
    {
      icon: ShieldCheck,
      title: "6. Third-Party Services",
      content:
        "Our website may include or use third-party services. These services operate under their own privacy policies and terms. We encourage users to review those policies before sharing information with third-party platforms.",
    },
    {
      icon: Eye,
      title: "7. Your Privacy Rights",
      content:
        "Depending on applicable laws, you may have the right to request access to, correction of, or deletion of your personal information. You may also contact us regarding questions about how your information is handled.",
    },
    {
      icon: Clock,
      title: "8. Data Retention",
      content:
        "Personal information may be retained for as long as necessary to provide services, maintain order records, resolve disputes, meet legal obligations, and support legitimate business purposes.",
    },
    {
      icon: Users,
      title: "9. Children's Privacy",
      content:
        "SnapMart is not intended to knowingly collect personal information from children without appropriate consent. If you believe that a child has provided personal information, please contact us so that the matter can be reviewed.",
    },
    {
      icon: RefreshCw,
      title: "10. Changes to This Privacy Policy",
      content:
        "We may update this Privacy Policy from time to time to reflect changes in our services, website functionality, or applicable requirements. Any updates will be published on this page with a revised Last Updated date.",
    },
  ];

  return (
    <div className="bg-[#fffaf5] min-h-screen">
      {/* Hero Section */}
      <section className="bg-gray-900 text-white py-20 px-5 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={32} />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold">Privacy Policy</h1>

          <p className="text-gray-300 mt-5 text-base md:text-lg">
            Your privacy matters to us. Learn how SnapMart collects, uses,
            shares, and protects your personal information.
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
            Welcome to SnapMart. We respect your privacy and are committed to
            handling your personal information responsibly. This Privacy Policy
            explains what information may be collected, how it may be used, and
            the measures taken to protect it when you interact with our website
            and services.
          </p>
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
            Have Questions About Your Privacy?
          </h2>

          <p className="text-orange-50 mt-3">
            If you have questions or concerns about this Privacy Policy, feel
            free to contact our support team.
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

export default PrivacyPolicy;
