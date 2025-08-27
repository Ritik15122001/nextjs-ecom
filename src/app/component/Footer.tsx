'use client';
import React, { useState } from "react";
import { Mail, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage } from '../context/LanguageContext';
import { subscribeEmail } from '../services/api'; // update path accordingly

function Footer() {
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const handleCategoryClick = (id: number) => {
    window.location.href = `/categories/${id}`;
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      alert(t("please_enter_email") || "Please enter a valid email");
      return;
    }
    setLoading(true);
    try {
      await subscribeEmail(email);
      alert(t("subscription_success") || "Subscription successful!");
      setEmail('');
    } catch (error) {
      console.error("Subscription error:", error);
      alert(t("subscription_failed") || "Subscription failed, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Mobile Expandable Content */}
        <div className={`footer-expandable-content ${isExpanded ? 'expanded' : ''}`}>
          <div className="footer-grid">
            {/* Newsletter */}
            <div className="newsletter">
              <p className="newsletter-text">{t("newsletter_text")}</p>
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <div className="input-container">
                  <Mail className="mail-icon" aria-hidden="true" />
                  <input
                    type="email"
                    placeholder={t("newsletter_placeholder")}
                    className="newsletter-input"
                    aria-label={t("newsletter_placeholder")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <button
                  className="submit-button"
                  aria-label={t("subscribeToNewsletter")}
                  type="submit"
                  disabled={loading}
                >
                  <ChevronRight className="arrow-icon" aria-hidden="true" />
                </button>
              </form>
              <p className="policy-text">
                {t("newsletter_policy")} <span className="underline">{t("policy")}</span>
              </p>
            </div>

            {/* Categories Links */}
            <div className="footer-links">
              <h4 className="footer-heading">{t("categories")}</h4>
              <ul className="footer-list">
                <li onClick={() => handleCategoryClick(3)}>{t("books")}</li>
                <li onClick={() => handleCategoryClick(4)}>{t("writingInstruments")}</li>
                <li onClick={() => handleCategoryClick(6)}>{t("stationeryEssentials")}</li>
                <li onClick={() => handleCategoryClick(5)}>{t("artAndCrafts")}</li>
                <li onClick={() => handleCategoryClick(14)}>{t("toysAndSports")}</li>
                <li onClick={() => handleCategoryClick(12)}>{t("partySupplies")}</li>
                <li onClick={() => handleCategoryClick(17)}>Water Bottles</li>
                <li onClick={() => handleCategoryClick(7)}>{t("gifting")}</li>
              </ul>
            </div>

            {/* Company Links */}
            <div className="footer-links">
              <h4 className="footer-heading">{t("company")}</h4>
              <ul className="footer-list">
                <li><a href="/under-development" aria-label={t("aboutStore")}>{t("aboutStore")}</a></li>
                <li><a href="/under-development" aria-label={t("careers")}>{t("careers")}</a></li>
                <li><a href="/under-development" aria-label={t("ourJournals")}>{t("ourJournals")}</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="footer-copy">
              {t("copyright")} <span className="brand-name">YourNotebook</span>. {t("allRightsReserved")}
            </p>
            <p className="footer-pay">
              {t("acceptFor")}: Savi Pay, PayPool, Berry Pay, Captaincard
            </p>
          </div>

          {/* Mobile Expand Button */}
          <button
            className="footer-expand-btn"
            onClick={toggleExpanded}
            aria-label={isExpanded ? "Collapse footer" : "Expand footer"}
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
