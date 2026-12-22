import { Link } from "react-router-dom";
import { LogoMark } from "./Logo";

// 👉 Put your real page links here
const INSTAGRAM_URL = "https://www.instagram.com/_regishahaha/";
const FACEBOOK_URL = "https://www.facebook.com/regisha.maharjan.9";

export function Footer() {
  return (
    <footer className="site-footer">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=League+Spartan:wght@400;500&family=Poppins:wght@400;500&display=swap');

        .site-footer {
          background: #ffffff;
          color: #212121;
          padding: 64px 0 22px;
          font-family: 'Poppins', sans-serif;
        }

        .site-footer-inner {
          width: 100%;
          max-width: 1304px;
          margin: 0 auto;
          padding: 0 32px;
          box-sizing: border-box;
        }

        .site-footer-top {
          display: flex;
          justify-content: space-between;
          gap: 40px;
          flex-wrap: wrap;
          padding-bottom: 32px;
          border-bottom: 1px solid #e7e0da;
        }

        .site-footer-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 10px;
          text-decoration: none;
        }

        .site-footer-brand span {
          font-family: 'League Spartan', sans-serif;
          font-weight: 400;
          font-size: 19px;
          color: #111111;
        }

        .site-footer-tag {
          font-size: 13.5px;
          color: #6b6b6b;
          max-width: 280px;
          line-height: 1.6;
          margin: 0;
        }

        .site-footer-cols {
          display: flex;
          gap: 56px;
        }

        .site-footer-col h4 {
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #111111;
          margin: 0 0 14px;
        }

        .site-footer-col a {
          display: block;
          font-size: 13.5px;
          color: #6b6b6b;
          margin-bottom: 10px;
          text-decoration: none;
        }

        .site-footer-col a:hover {
          color: #111111;
        }

        .site-footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 20px;
          font-size: 12.5px;
          color: #6b6b6b;
          flex-wrap: wrap;
          gap: 10px;
        }

        .site-footer-social {
          display: flex;
          gap: 12px;
        }

        .site-footer-social a {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid #dcd4cc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6b6b6b;
          transition: background .16s ease, border-color .16s ease,
            color .16s ease, transform .16s ease;
        }

        .site-footer-social a:hover {
          background: #111111;
          border-color: #111111;
          color: #ffffff;
          transform: translateY(-1px);
        }

        @media (max-width: 768px) {
          .site-footer-inner {
            padding: 0 24px;
          }
          .site-footer-cols {
            gap: 32px;
          }
        }

        @media (max-width: 480px) {
          .site-footer-top {
            flex-direction: column;
          }
          .site-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div>
            <Link to="/" className="site-footer-brand">
              <LogoMark size={22} />
              <span>creatorhub</span>
            </Link>

            <p className="site-footer-tag">
              Your Next Collaboration Starts Here.
            </p>
          </div>

          <div className="site-footer-cols">
            <div className="site-footer-col">
              <h4>Platform</h4>
              <Link to="/">Home</Link>
              <Link to="/campaigns?source=landing">Campaigns</Link>
              <Link to="/pricing">Pricing</Link>
              <Link to="/for-brands">For Brands</Link>
              <Link to="/about">About</Link>
            </div>

            <div className="site-footer-col">
              <h4>Account</h4>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} creatorhub. All rights reserved.</span>

          <div className="site-footer-social">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.1-2.4-.1-2.5 0-4.2 1.5-4.2 4.3v2.5H7.5v3.3h2.8V22h3.2z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;