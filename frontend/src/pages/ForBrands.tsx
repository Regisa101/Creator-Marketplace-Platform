// frontend/src/pages/ForBrands.tsx
// creatorhub "For Brands" page, styled to match the About and Pricing pages.

import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarClock,
  Check,
  ClipboardList,
  Copy,
  FileSignature,
  Flag,
  Megaphone,
  MessagesSquare,
  Scale,
  Search,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { PublicNavbar } from "../components/PublicNavbar";
import { Footer } from "../components/Footer";

/* ============================================
   CONTENT
============================================ */

const STEPS = [
  {
    number: "01",
    title: "Post",
    text: "Create a campaign with your brief, deliverables, budget, timeline and how many creators you need.",
  },
  {
    number: "02",
    title: "Review",
    text: "Creators apply with their proposed rate. Compare profiles, portfolios and social links in one inbox.",
  },
  {
    number: "03",
    title: "Negotiate",
    text: "Chat with shortlisted creators and agree on a price using offers you can accept, counter or decline.",
  },
  {
    number: "04",
    title: "Hire",
    text: "Finalize the contract and pay the 10% platform fee online. The creator is selected once it is paid.",
  },
  {
    number: "05",
    title: "Track",
    text: "Follow the collaboration, approve deliverables and mark the work complete.",
  },
];

const FEATURES = [
  {
    icon: Megaphone,
    title: "Campaign builder",
    text: "Describe the work, set a fixed or negotiable budget, add content specs, deadlines and the number of creators you need.",
  },
  {
    icon: ClipboardList,
    title: "Applications inbox",
    text: "Every application lands in one place with the creator's rate, so you can compare and shortlist quickly.",
  },
  {
    icon: Search,
    title: "Creator discovery",
    text: "Browse creator profiles with portfolios and social links before you decide who to talk to.",
  },
  {
    icon: MessagesSquare,
    title: "Built-in messaging",
    text: "Talk to creators without leaving the platform. Questions about deliverables and timelines stay organized.",
  },
  {
    icon: Scale,
    title: "Price negotiation",
    text: "Agree on a fair price with offer cards you can accept, counter or decline, right inside the chat.",
  },
  {
    icon: FileSignature,
    title: "Clear contracts",
    text: "The agreed rate, duration and terms are saved in a contract, so both sides know exactly what was promised.",
  },
  {
    icon: Wallet,
    title: "Secure payments",
    text: "Pay the platform fee online with Khalti and keep every payment recorded in your account.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    text: "See applications, creators hired, total spend and completion rate for every campaign.",
  },
];

const EXTRAS = [
  {
    icon: Bell,
    title: "Notifications",
    text: "Get alerts about applications, messages and campaign deadlines.",
  },
  {
    icon: CalendarClock,
    title: "Extend deadlines",
    text: "Deadline passed with spots still open? Extend it and keep receiving applications.",
  },
  {
    icon: Copy,
    title: "Duplicate campaigns",
    text: "Run a similar campaign again in a few clicks instead of starting from scratch.",
  },
  {
    icon: Flag,
    title: "Complaint support",
    text: "If something goes wrong, raise a complaint and the creatorhub team will look into it.",
  },
];

const NEGOTIATION_POINTS = [
  "Choose a fixed price or a negotiable budget range for each campaign.",
  "Creators send their price as an offer card. You accept, counter or decline.",
  "On negotiable campaigns, the chat can counter creator offers for you, starting near your range minimum. Take over any time.",
  "The agreed price carries into the contract, and you still decide who to select.",
];

const MESSAGING_POINTS = [
  "Early conversations are guided. Creators pick questions about deliverables, deadline or price and get answers from your campaign details.",
  "Free typing opens up once you select a creator or choose to allow more chat.",
  "All your conversations live in one inbox, with notifications so you never miss a reply.",
];

const FAQS = [
  {
    question: "Can I negotiate the price with creators?",
    answer:
      "Yes. When you set a campaign budget as negotiable, creators can send offers and you can accept, counter or decline them in the chat. If you prefer one price, set the budget as fixed.",
  },
  {
    question: "When do I pay, and how much?",
    answer:
      "creatorhub charges a 10% platform fee when you hire a creator. You pay it online after finalizing the contract, and the creator is selected once the fee is paid.",
  },
  {
    question: "What if nobody applies before my deadline?",
    answer:
      "You will be notified, and you can extend the deadline to keep the campaign open or delete it.",
  },
  {
    question: "Do creators pay to join?",
    answer: "No. Creators can join creatorhub and apply for campaigns for free.",
  },
];

/* ============================================
   PAGE
============================================ */

export function ForBrands() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="fb-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

        /* ============================================
           BASE
        ============================================ */

        .fb-page {
          --content-width: 1304px;
          --content-left-space: 32px;
          --content-right-space: 32px;

          --fb-ink: #111111;
          --fb-soft: #6b6b6b;
          --fb-green: #1b5e3b;
          --fb-green-dark: #154b30;
          --fb-tint: #eaf4ee;
          --fb-border: #e6e6e6;

          min-height: 100vh;
          background: #ffffff;
          color: #212121;
          font-family: 'Poppins', sans-serif;
          font-weight: 400;
          overflow-x: hidden;
        }

        .fb-page,
        .fb-page *,
        .fb-page *::before,
        .fb-page *::after {
          box-sizing: border-box;
          font-family: 'Poppins', sans-serif;
        }

        .fb-page a {
          text-decoration: none;
        }

        .fb-container {
          width: 100%;
          max-width: var(--content-width);
          margin: 0 auto;
          padding-left: var(--content-left-space);
          padding-right: var(--content-right-space);
        }

        .fb-divider {
          width: 100%;
          height: 1px;
          background: #d6d6d6;
        }

        /* ============================================
           PILL HEADER + SECTION HEADINGS
        ============================================ */

        .fb-pill-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 22px;
          max-width: 620px;
          margin: 0 auto 26px;
        }

        .fb-pill-row::before,
        .fb-pill-row::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e2e2e2;
        }

        .fb-pill {
          padding: 8px 22px;
          border-radius: 999px;
          background: var(--fb-tint);
          color: var(--fb-green);
          font-size: 13px;
          font-weight: 500;
          letter-spacing: .04em;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .fb-section {
          padding: 95px 0;
        }

        .fb-section-heading {
          max-width: 760px;
          margin: 0 auto;
          text-align: center;
        }

        .fb-section-title {
          margin: 0;
          color: var(--fb-ink);
          font-size: 44px;
          font-weight: 500;
          line-height: 1.12;
          letter-spacing: -.03em;
        }

        .fb-section-intro {
          max-width: 640px;
          margin: 20px auto 0;
          color: var(--fb-soft);
          font-size: 17px;
          line-height: 1.7;
        }

        /* ============================================
           HERO
        ============================================ */

        .fb-hero {
          position: relative;
          padding: 126px 0 108px;
          background: #ffffff;
          text-align: center;
          overflow: hidden;
        }

        .fb-hero-curves {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        .fb-hero .fb-container {
          position: relative;
          z-index: 1;
        }

        .fb-hero-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 860px;
          margin: 0 auto;
        }

        .fb-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 16px;
          margin-bottom: 30px;
          border-radius: 999px;
          background: #f2f2f2;
          color: #333333;
          font-size: 12.5px;
          font-weight: 400;
        }

        .fb-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--fb-green);
        }

        .fb-hero h1 {
          margin: 0;
          color: var(--fb-ink);
          font-size: 62px;
          font-weight: 500;
          line-height: 1.12;
          letter-spacing: -.035em;
        }

        .fb-accent {
          color: var(--fb-green);
        }

        .fb-hero-copy {
          max-width: 600px;
          margin: 26px 0 0;
          color: #555555;
          font-size: 15.5px;
          line-height: 1.65;
        }

        .fb-hero-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 26px;
          margin-top: 32px;
          flex-wrap: wrap;
        }

        .fb-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          background: var(--fb-green);
          border: 1px solid var(--fb-green);
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 500;
          transition: background .18s ease, transform .18s ease;
        }

        .fb-btn:hover {
          background: var(--fb-green-dark);
          border-color: var(--fb-green-dark);
          color: #ffffff;
          transform: translateY(-2px);
        }

        .fb-btn-outline {
          background: #ffffff;
          border-color: #cfcfcf;
          color: var(--fb-ink);
        }

        .fb-btn-outline:hover {
          background: #ffffff;
          border-color: var(--fb-ink);
          color: var(--fb-ink);
        }

        .fb-hero-link {
          padding-bottom: 2px;
          border-bottom: 1px solid var(--fb-ink);
          color: var(--fb-ink);
          font-size: 13.5px;
          transition: opacity .16s ease;
        }

        .fb-hero-link:hover {
          color: var(--fb-ink);
          opacity: .7;
        }

        .fb-hero-points {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px 26px;
          margin: 40px 0 0;
          padding: 0;
          list-style: none;
        }

        .fb-hero-points li {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #444444;
          font-size: 13.5px;
        }

        .fb-hero-points svg {
          color: var(--fb-green);
        }

        /* ============================================
           HOW IT WORKS
        ============================================ */

        .fb-steps {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
          margin-top: 52px;
        }

        .fb-step {
          padding: 28px 22px 30px;
          background: #ffffff;
          border: 1px solid var(--fb-border);
          border-radius: 18px;
          text-align: left;
          transition: border-color .18s ease, box-shadow .18s ease;
        }

        .fb-step:hover {
          border-color: #cfe3d5;
          box-shadow: 0 8px 24px rgba(25, 80, 45, .06);
        }

        .fb-step-number {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 26px;
          border-radius: 50%;
          background: var(--fb-tint);
          color: var(--fb-green);
          font-size: 13px;
          font-weight: 500;
        }

        .fb-step h3 {
          margin: 0 0 8px;
          color: var(--fb-ink);
          font-size: 19px;
          font-weight: 500;
          letter-spacing: -.01em;
        }

        .fb-step p {
          margin: 0;
          color: var(--fb-soft);
          font-size: 13.5px;
          line-height: 1.65;
        }

        /* ============================================
           FEATURE CARDS
        ============================================ */

        .fb-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          margin-top: 52px;
        }

        .fb-card {
          min-height: 250px;
          padding: 30px 26px;
          background: #ffffff;
          border: 1px solid var(--fb-border);
          border-radius: 18px;
          text-align: left;
          transition: border-color .18s ease, box-shadow .18s ease, transform .18s ease;
        }

        .fb-card:hover {
          border-color: #cfe3d5;
          box-shadow: 0 8px 24px rgba(25, 80, 45, .06);
          transform: translateY(-3px);
        }

        .fb-card-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 30px;
          border-radius: 50%;
          background: var(--fb-tint);
          color: var(--fb-green);
        }

        .fb-card h3 {
          margin: 0 0 10px;
          color: var(--fb-ink);
          font-size: 19px;
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: -.01em;
        }

        .fb-card p {
          margin: 0;
          color: var(--fb-soft);
          font-size: 14px;
          line-height: 1.65;
        }

        /* ============================================
           SPLIT SECTIONS (negotiation + messaging)
        ============================================ */

        .fb-split {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 64px;
          align-items: center;
        }

        .fb-split-copy .fb-pill {
          display: inline-block;
          margin-bottom: 22px;
        }

        .fb-split-copy h2 {
          margin: 0;
          color: var(--fb-ink);
          font-size: 40px;
          font-weight: 500;
          line-height: 1.15;
          letter-spacing: -.03em;
        }

        .fb-split-copy > p {
          margin: 18px 0 0;
          color: var(--fb-soft);
          font-size: 16px;
          line-height: 1.7;
        }

        .fb-checks {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin: 28px 0 0;
          padding: 0;
          list-style: none;
        }

        .fb-checks li {
          display: grid;
          grid-template-columns: 24px minmax(0, 1fr);
          gap: 12px;
          align-items: start;
          color: #3d3d3d;
          font-size: 14.5px;
          line-height: 1.6;
        }

        .fb-check-dot {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--fb-tint);
          color: var(--fb-green);
        }

        .fb-split--reverse .fb-split-copy {
          order: 2;
        }

        .fb-split--reverse .fb-mock {
          order: 1;
        }

        /* illustration card */

        .fb-mock {
          position: relative;
          padding: 26px;
          background: #faf9f6;
          border: 1px solid var(--fb-border);
          border-radius: 22px;
          overflow: hidden;
        }

        .fb-mock-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding-bottom: 16px;
          margin-bottom: 18px;
          border-bottom: 1px solid #ebe8e1;
        }

        .fb-mock-head strong {
          display: block;
          color: var(--fb-ink);
          font-size: 14.5px;
          font-weight: 500;
        }

        .fb-mock-head small {
          display: block;
          margin-top: 3px;
          color: var(--fb-soft);
          font-size: 12px;
        }

        .fb-mock-tag {
          flex: none;
          padding: 4px 10px;
          border-radius: 999px;
          background: #ffffff;
          border: 1px solid #e3e0d9;
          color: #777777;
          font-size: 11px;
        }

        .fb-msgs {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .fb-bubble {
          max-width: 82%;
          padding: 11px 14px;
          border-radius: 16px;
          font-size: 13.5px;
          line-height: 1.5;
        }

        .fb-bubble small {
          display: block;
          margin-bottom: 3px;
          font-size: 11px;
          opacity: .7;
        }

        .fb-bubble--creator {
          align-self: flex-start;
          background: #ffffff;
          border: 1px solid #e6e3dd;
          color: #2b2b2b;
          border-bottom-left-radius: 5px;
        }

        .fb-bubble--brand {
          align-self: flex-end;
          background: var(--fb-green);
          color: #ffffff;
          border-bottom-right-radius: 5px;
        }

        .fb-offer {
          align-self: flex-start;
          width: 82%;
          padding: 14px 16px;
          background: #ffffff;
          border: 1px solid #cfe3d5;
          border-radius: 16px;
        }

        .fb-offer--brand {
          align-self: flex-end;
        }

        .fb-offer small {
          display: block;
          color: var(--fb-soft);
          font-size: 11px;
        }

        .fb-offer strong {
          display: block;
          margin: 2px 0 10px;
          color: var(--fb-ink);
          font-size: 20px;
          font-weight: 600;
          letter-spacing: -.01em;
        }

        .fb-offer-actions {
          display: flex;
          gap: 8px;
        }

        .fb-offer-actions span {
          padding: 6px 12px;
          border-radius: 8px;
          border: 1px solid #d9d9d9;
          color: #444444;
          font-size: 12px;
        }

        .fb-offer-actions span:first-child {
          background: var(--fb-green);
          border-color: var(--fb-green);
          color: #ffffff;
        }

        .fb-agreed {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 6px;
          padding: 10px 14px;
          border-radius: 12px;
          background: var(--fb-tint);
          color: var(--fb-green);
          font-size: 13px;
          font-weight: 500;
        }

        .fb-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 18px;
          padding-top: 16px;
          border-top: 1px solid #ebe8e1;
        }

        .fb-chips span {
          padding: 7px 12px;
          border-radius: 999px;
          background: #ffffff;
          border: 1px solid #dcdad3;
          color: #444444;
          font-size: 12px;
        }

        .fb-mock-note {
          margin: 16px 0 0;
          color: #9a9a9a;
          font-size: 11.5px;
          text-align: center;
        }

        /* ============================================
           PRICING STRIP
        ============================================ */

        .fb-price {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 40px;
          align-items: center;
          max-width: 1100px;
          margin: 52px auto 0;
          padding: 44px;
          background: #ffffff;
          border: 1px solid var(--fb-border);
          border-radius: 22px;
        }

        .fb-price-figure {
          color: var(--fb-green);
          font-size: 84px;
          font-weight: 500;
          line-height: 1;
          letter-spacing: -.04em;
        }

        .fb-price-label {
          margin: 12px 0 0;
          color: var(--fb-ink);
          font-size: 20px;
          font-weight: 500;
        }

        .fb-price-sub {
          margin: 8px 0 0;
          color: var(--fb-soft);
          font-size: 14.5px;
          line-height: 1.65;
        }

        .fb-price .fb-checks {
          margin-top: 0;
        }

        .fb-price-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 22px;
          color: var(--fb-green);
          font-size: 14px;
          font-weight: 500;
          transition: transform .16s ease;
        }

        .fb-price-link:hover {
          color: var(--fb-green);
          transform: translateX(4px);
        }

        /* ============================================
           FAQ
        ============================================ */

        .fb-faq {
          max-width: 820px;
          margin: 52px auto 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .fb-faq details {
          background: #ffffff;
          border: 1px solid var(--fb-border);
          border-radius: 14px;
          transition: border-color .18s ease;
        }

        .fb-faq details[open] {
          border-color: #cfe3d5;
        }

        .fb-faq summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 24px;
          color: var(--fb-ink);
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          list-style: none;
        }

        .fb-faq summary::-webkit-details-marker {
          display: none;
        }

        .fb-faq summary::after {
          content: "+";
          flex: none;
          color: var(--fb-green);
          font-size: 22px;
          font-weight: 400;
          line-height: 1;
        }

        .fb-faq details[open] summary::after {
          content: "\\2212";
        }

        .fb-faq p {
          margin: 0;
          padding: 0 24px 22px;
          color: var(--fb-soft);
          font-size: 14.5px;
          line-height: 1.7;
        }

        /* ============================================
           CTA
        ============================================ */

        .fb-cta {
          width: calc(100% - 2 * var(--content-left-space));
          max-width: calc(var(--content-width) - 2 * var(--content-left-space));
          margin: 64px auto;
          background: linear-gradient(
            110deg,
            #f3f3f3 0%,
            #fafafa 42%,
            #ffffff 72%,
            #f2f2f2 100%
          );
          border: 1px solid #e7e7e7;
          border-radius: 16px;
          overflow: hidden;
        }

        .fb-cta-inner {
          min-height: 340px;
          padding: 64px 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .fb-cta-inner h2 {
          max-width: 760px;
          margin: 0 auto 16px;
          color: var(--fb-ink);
          font-size: 40px;
          font-weight: 500;
          line-height: 1.15;
          letter-spacing: -.03em;
        }

        .fb-cta-inner p {
          max-width: 560px;
          margin: 0 auto 30px;
          color: var(--fb-soft);
          font-size: 16px;
          line-height: 1.7;
        }

        .fb-cta-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        /* ============================================
           RESPONSIVE
        ============================================ */

        @media (max-width: 1180px) {
          .fb-steps {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 1050px) {
          .fb-hero h1 {
            font-size: 54px;
          }

          .fb-section-title {
            font-size: 40px;
          }

          .fb-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .fb-card {
            min-height: 0;
          }
        }

        @media (max-width: 900px) {
          .fb-split,
          .fb-price {
            grid-template-columns: 1fr;
            gap: 36px;
          }

          .fb-split--reverse .fb-split-copy,
          .fb-split--reverse .fb-mock {
            order: initial;
          }
        }

        @media (max-width: 760px) {
          .fb-page {
            --content-left-space: 18px;
            --content-right-space: 18px;
          }

          .fb-hero {
            padding: 96px 0 76px;
          }

          .fb-hero h1 {
            font-size: 44px;
          }

          .fb-section {
            padding: 68px 0;
          }

          .fb-section-title,
          .fb-split-copy h2 {
            font-size: 32px;
          }

          .fb-grid,
          .fb-steps {
            grid-template-columns: 1fr;
          }

          .fb-price {
            padding: 30px 24px;
          }

          .fb-price-figure {
            font-size: 68px;
          }

          .fb-cta-inner {
            min-height: 0;
            padding: 52px 24px;
          }

          .fb-cta-inner h2 {
            font-size: 32px;
          }
        }

        @media (max-width: 480px) {
          .fb-hero h1 {
            font-size: 34px;
          }

          .fb-hero-copy {
            font-size: 14.5px;
          }

          .fb-badge {
            font-size: 12px;
            margin-bottom: 24px;
          }

          .fb-section-title,
          .fb-split-copy h2 {
            font-size: 28px;
          }

          .fb-mock {
            padding: 18px;
          }

          .fb-bubble,
          .fb-offer {
            max-width: 92%;
            width: auto;
          }

          .fb-faq summary {
            padding: 18px 18px;
            font-size: 15px;
          }

          .fb-faq p {
            padding: 0 18px 20px;
          }

          .fb-cta {
            width: calc(100% - 36px);
          }

          .fb-cta-inner {
            padding: 44px 20px;
          }

          .fb-cta-inner h2 {
            font-size: 28px;
          }

          .fb-cta-actions {
            width: 100%;
            flex-direction: column;
          }

          .fb-cta-actions .fb-btn {
            width: 100%;
          }
        }
      `}</style>

      <PublicNavbar />

      {/* ============================================
          HERO
      ============================================ */}

      <section className="fb-hero">
        {/* faint decorative curves */}
        <svg
          className="fb-hero-curves"
          viewBox="0 0 1440 460"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-40 140 C 120 120, 260 200, 330 460"
            stroke="#ececec"
            strokeWidth="1.5"
          />
          <path
            d="M1480 120 C 1330 150, 1230 260, 1160 470"
            stroke="#ececec"
            strokeWidth="1.5"
          />
        </svg>

        <div className="fb-container">
          <div className="fb-hero-inner">
            <span className="fb-badge">
              <span className="fb-badge-dot" />
              creatorhub for Brands
            </span>

            <h1>
              Find, negotiate and hire
              <br />
              the right <span className="fb-accent">creators</span>
            </h1>

            <p className="fb-hero-copy">
              Post a campaign, review applications, chat and agree on a price,
              then pay and track the work. Everything your brand needs to
              collaborate with creators lives in one place.
            </p>

            <div className="fb-hero-actions">
              <Link to="/register/business" className="fb-btn">
                Post a Campaign
                <ArrowRight size={14} />
              </Link>

              <Link to="/pricing" className="fb-hero-link">
                View Pricing
              </Link>
            </div>

            <ul className="fb-hero-points">
              <li>
                <Check size={15} />
                No upfront platform charge
              </li>
              <li>
                <Check size={15} />
                Negotiate prices in chat
              </li>
              <li>
                <Check size={15} />
                Creators join for free
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          HOW IT WORKS
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-section-heading">
            <div className="fb-pill-row">
              <span className="fb-pill">How it works</span>
            </div>

            <h2 className="fb-section-title">
              From idea to finished content in five steps.
            </h2>

            <p className="fb-section-intro">
              A simple flow that keeps your applications, conversations,
              contracts and payments organized.
            </p>
          </div>

          <div className="fb-steps">
            {STEPS.map((step) => (
              <article className="fb-step" key={step.number}>
                <div className="fb-step-number">{step.number}</div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          FEATURES
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-section-heading">
            <div className="fb-pill-row">
              <span className="fb-pill">What you get</span>
            </div>

            <h2 className="fb-section-title">
              Everything a brand needs to run a campaign.
            </h2>
          </div>

          <div className="fb-grid">
            {FEATURES.map((item) => {
              const Icon = item.icon;

              return (
                <article className="fb-card" key={item.title}>
                  <div className="fb-card-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          NEGOTIATION
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-split">
            <div className="fb-split-copy">
              <span className="fb-pill">Price negotiation</span>

              <h2>Agree on a fair price, right inside the chat.</h2>

              <p>
                No more switching apps to haggle. Creators send their price as
                an offer, you respond, and the final number is recorded for
                your contract.
              </p>

              <ul className="fb-checks">
                {NEGOTIATION_POINTS.map((point) => (
                  <li key={point}>
                    <span className="fb-check-dot">
                      <Check size={14} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="fb-mock" aria-hidden="true">
              <div className="fb-mock-head">
                <div>
                  <strong>Weekly Style Content Partnership</strong>
                  <small>Budget range NPR 5,000 – 8,000</small>
                </div>
                <span className="fb-mock-tag">Negotiable</span>
              </div>

              <div className="fb-msgs">
                <div className="fb-offer">
                  <small>Creator offer</small>
                  <strong>NPR 7,500</strong>
                  <div className="fb-offer-actions">
                    <span>Accept</span>
                    <span>Counter</span>
                    <span>Decline</span>
                  </div>
                </div>

                <div className="fb-offer fb-offer--brand">
                  <small>Your counter</small>
                  <strong>NPR 6,200</strong>
                </div>

                <div className="fb-offer">
                  <small>Creator offer</small>
                  <strong>NPR 6,500</strong>
                  <div className="fb-offer-actions">
                    <span>Accept</span>
                    <span>Counter</span>
                    <span>Decline</span>
                  </div>
                </div>

                <div className="fb-agreed">
                  <Check size={15} />
                  Price agreed · NPR 6,500
                </div>
              </div>

              <p className="fb-mock-note">Illustration of a negotiation</p>
            </div>
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          MESSAGING
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-split fb-split--reverse">
            <div className="fb-split-copy">
              <span className="fb-pill">Messaging</span>

              <h2>Conversations that stay focused and organized.</h2>

              <p>
                Talk to creators without sharing personal contact details or
                losing track across apps. Every conversation is tied to the
                campaign it belongs to.
              </p>

              <ul className="fb-checks">
                {MESSAGING_POINTS.map((point) => (
                  <li key={point}>
                    <span className="fb-check-dot">
                      <Check size={14} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="fb-mock" aria-hidden="true">
              <div className="fb-mock-head">
                <div>
                  <strong>Messages</strong>
                  <small>Weekly Style Content Partnership</small>
                </div>
                <span className="fb-mock-tag">Campaign chat</span>
              </div>

              <div className="fb-msgs">
                <div className="fb-bubble fb-bubble--creator">
                  <small>Creator</small>
                  Hi! I'm interested in this campaign.
                </div>

                <div className="fb-bubble fb-bubble--brand">
                  <small>Your brand</small>
                  Hello! Thanks for your interest. How can I help you?
                </div>

                <div className="fb-bubble fb-bubble--creator">
                  <small>Creator</small>
                  Could you confirm exactly what deliverables you need?
                </div>

                <div className="fb-bubble fb-bubble--brand">
                  <small>Your brand</small>
                  You can find the deliverables and timeline in the campaign
                  details.
                </div>
              </div>

              <div className="fb-chips">
                <span>Send greeting</span>
                <span>Start negotiation</span>
                <span>Share details</span>
                <span>We're reviewing</span>
              </div>

              <p className="fb-mock-note">Illustration of a campaign chat</p>
            </div>
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          STAY IN CONTROL
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-section-heading">
            <div className="fb-pill-row">
              <span className="fb-pill">Stay in control</span>
            </div>

            <h2 className="fb-section-title">
              Tools that keep every campaign on track.
            </h2>
          </div>

          <div className="fb-grid">
            {EXTRAS.map((item) => {
              const Icon = item.icon;

              return (
                <article className="fb-card" key={item.title}>
                  <div className="fb-card-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          PRICING
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-section-heading">
            <div className="fb-pill-row">
              <span className="fb-pill">Pricing</span>
            </div>

            <h2 className="fb-section-title">
              Simple, transparent pricing.
            </h2>

            <p className="fb-section-intro">
              Post and manage campaigns without an upfront platform charge. You
              only pay when you hire.
            </p>
          </div>

          <div className="fb-price">
            <div>
              <div className="fb-price-figure">10%</div>
              <p className="fb-price-label">Platform fee when you hire</p>
              <p className="fb-price-sub">
                Charged on the creator payment when you select a creator.
              </p>
              <Link to="/pricing" className="fb-price-link">
                See full pricing
                <ArrowRight size={14} />
              </Link>
            </div>

            <ul className="fb-checks">
              <li>
                <span className="fb-check-dot">
                  <Check size={14} />
                </span>
                No upfront platform charge for posting campaigns
              </li>
              <li>
                <span className="fb-check-dot">
                  <Check size={14} />
                </span>
                Creators join and apply for free
              </li>
              <li>
                <span className="fb-check-dot">
                  <ShieldCheck size={14} />
                </span>
                Pay the platform fee securely online with Khalti
              </li>
              <li>
                <span className="fb-check-dot">
                  <Store size={14} />
                </span>
                Every payment and contract is saved in your account
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div className="fb-divider" />

      {/* ============================================
          FAQ
      ============================================ */}

      <section className="fb-section">
        <div className="fb-container">
          <div className="fb-section-heading">
            <div className="fb-pill-row">
              <span className="fb-pill">FAQ</span>
            </div>

            <h2 className="fb-section-title">Questions brands ask.</h2>
          </div>

          <div className="fb-faq">
            {FAQS.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          CTA
      ============================================ */}

      <section className="fb-cta">
        <div className="fb-cta-inner">
          <h2>Ready to launch your first campaign?</h2>

          <p>
            Create your brand account, post a campaign and start receiving
            applications from creators.
          </p>

          <div className="fb-cta-actions">
            <Link to="/register/business" className="fb-btn">
              Post a Campaign
              <ArrowRight size={14} />
            </Link>

            <Link to="/pricing" className="fb-btn fb-btn-outline">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default ForBrands;