import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Home,
  ShieldCheck,
  QrCode,
  TrendingUp,
  Wand2,
  CalendarCheck,
  Check,
  Compass,
  Building2,
  MapPin,
  Star,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const SERVICES = [
  {
    icon: Home,
    title: "Handpicked Spaces",
    desc: "From sunlit coastal villas to quiet mountain cabins and heritage homes — chosen for warmth, comfort, and character.",
  },
  {
    icon: QrCode,
    title: "Zero-Fee Direct UPI",
    desc: "Pay hosts directly with instant QR codes and UPI links across GPay, PhonePe, Paytm, and BHIM — no platform cut.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Guest Reviews",
    desc: "Every rating comes from a real booking, so you read honest stories instead of unverified opinions.",
  },
  {
    icon: TrendingUp,
    title: "Host Hub & Pricing Insights",
    desc: "Live revenue tracking, one-click UPI payment verification, and local rate suggestions built for owners.",
  },
  {
    icon: Wand2,
    title: "AI Listing Writer",
    desc: "Share a few highlights and publish a warm, inviting property description in seconds.",
  },
  {
    icon: CalendarCheck,
    title: "Real-Time Availability",
    desc: "Smart date locking keeps calendars accurate automatically, with simple, transparent cancellations.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Discover or list",
    desc: "Guests browse with calm, intuitive filters. Owners publish and edit listings effortlessly.",
  },
  {
    num: "02",
    title: "Connect directly",
    desc: "Clear nightly totals with instant LinkPe UPI checkout — no surprise fees at the final step.",
  },
  {
    num: "03",
    title: "Stay, share & grow",
    desc: "Travelers leave verified reviews while hosts track bookings and earnings in one clean hub.",
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useSelector((state) => state.user);

  return (
    <div className="hh-landing">
      {/* Modern Airy Split Hero (No Dark Photo, No Black Overlay) */}
      <section className="hh-hero-modern" aria-label="Welcome to HomelyHub">
        <div className="hh-hero-aura orb-1" aria-hidden="true" />
        <div className="hh-hero-aura orb-2" aria-hidden="true" />
        <div className="hh-hero-aura orb-3" aria-hidden="true" />
        <div className="hh-hero-grid-pattern" aria-hidden="true" />

        <div className="hh-hero-modern-inner">
          {/* Left: Editorial Copy & CTAs */}
          <div className="hh-hero-modern-copy">
            <span className="hh-hero-badge">
              <span className="hh-hero-badge-dot" />
              Hospitality, reimagined for India
            </span>

            <h1 className="hh-hero-modern-title">
              Homes worth traveling for, booked <em>directly.</em>
            </h1>

            <p className="hh-hero-modern-sub">
              HomelyHub connects travelers with independent hosts — combining
              thoughtful stays, zero-fee LinkPe UPI checkout, verified reviews,
              and smart tools designed for modern hosting.
            </p>

            <div className="hh-landing-hero-actions">
              <Link to="/stays" className="hh-hero-primary-btn">
                <span>Explore stays</span>
                <ArrowRight size={17} />
              </Link>
              <Link
                to={isAuthenticated ? "/host/dashboard" : "/signup"}
                className="hh-hero-light-btn"
              >
                {isAuthenticated ? "Open Host Hub" : "Become a host"}
              </Link>
            </div>

            <div className="hh-hero-modern-trust">
              <div className="hh-trust-metric">
                <strong>0%</strong>
                <span>UPI gateway fee</span>
              </div>
              <span className="hh-trust-sep" />
              <div className="hh-trust-metric">
                <strong>Verified</strong>
                <span>Real-stay reviews</span>
              </div>
              <span className="hh-trust-sep" />
              <div className="hh-trust-metric">
                <strong>All-in-One</strong>
                <span>Guest &amp; Host suite</span>
              </div>
            </div>
          </div>

          {/* Right: Interactive Floating Bento Showcase */}
          <div className="hh-hero-showcase" aria-hidden="true">
            {/* Floating Rating Pill */}
            <div className="hh-float-pill pill-rating">
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span>
                <strong>4.8</strong> · Verified stays only
              </span>
            </div>

            {/* Primary Showcase Card: Host Business Suite */}
            <div className="hh-bento-main">
              <div className="hh-bento-top">
                <div className="hh-bento-brand">
                  <Sparkles size={15} />
                  <span>Host Business Suite</span>
                </div>
                <span className="hh-bento-live">Live insights</span>
              </div>

              <div className="hh-bento-metric-row">
                <div>
                  <small>Direct Earnings</small>
                  <strong>0% commission</strong>
                </div>
                <span className="hh-bento-delta">+18% smarter rates</span>
              </div>

              <div className="hh-bento-bars">
                {[38, 52, 46, 68, 60, 82, 94].map((h, idx) => (
                  <span
                    key={idx}
                    className={`hh-bento-bar${idx === 6 ? " peak" : ""}`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="hh-bento-chips">
                <span>
                  <CheckCircle2 size={13} /> UPI verified
                </span>
                <span>
                  <TrendingUp size={13} /> Pricing AI
                </span>
                <span>
                  <ShieldCheck size={13} /> Churn CSV ready
                </span>
              </div>
            </div>

            {/* Secondary Card: LinkPe Zero-Fee UPI */}
            <div className="hh-bento-upi">
              <div className="hh-upi-icon-box">
                <QrCode size={22} />
              </div>
              <div>
                <strong>LinkPe Direct UPI</strong>
                <small>GPay · PhonePe · Paytm · ₹0 fee</small>
              </div>
              <span className="hh-upi-check">
                <Check size={14} strokeWidth={3} />
              </span>
            </div>

            {/* Bottom Floating Pills */}
            <div className="hh-float-pill pill-map">
              <MapPin size={15} />
              <span>Exact Google Maps &amp; Directions</span>
            </div>

            <div className="hh-float-pill pill-cal">
              <CalendarCheck size={15} />
              <span>Fast dd/m/y calendar</span>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Are */}
      <section className="hh-landing-section hh-about-band">
        <div className="hh-landing-container hh-about-grid">
          <div className="hh-about-lead">
            <span className="hh-kicker">Who we are</span>
            <h2 className="hh-display-h2">
              A quieter, fairer home for stays and the people who open them.
            </h2>
          </div>
          <div className="hh-about-copy">
            <p className="hh-lead-p">
              Most booking platforms stand between guests and hosts with steep
              commissions and noisy checkout flows.
            </p>
            <p>
              HomelyHub strips away the middlemen. We focus on clarity, speed,
              and direct trust — so travelers know exactly what they are paying,
              and property owners keep what they earn.
            </p>
          </div>
        </div>
      </section>

      {/* What We Provide */}
      <section className="hh-landing-section">
        <div className="hh-landing-container">
          <div className="hh-landing-heading">
            <span className="hh-kicker">What we provide</span>
            <h2 className="hh-display-h2">
              Everything you need, nothing in your way.
            </h2>
            <p>
              Designed from the ground up for effortless discovery, direct
              payments, and stress-free hosting.
            </p>
          </div>

          <div className="hh-services-grid">
            {SERVICES.map(({ icon: Icon, title, desc }, idx) => (
              <article className="hh-service-card" key={title}>
                <div className="hh-service-top">
                  <div className="hh-service-icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <span className="hh-service-index">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* For Travelers vs Property Owners */}
      <section className="hh-landing-section hh-dual-band">
        <div className="hh-landing-container hh-dual-grid">
          <div className="hh-role-card">
            <div className="hh-role-head">
              <Compass size={18} strokeWidth={1.9} />
              <span>For travelers</span>
            </div>
            <h3 className="hh-display-h3">Travel with clarity and peace of mind.</h3>
            <ul className="hh-role-list">
              <li>
                <span className="hh-check-badge">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Filter calmly by city, guests, price range, and amenities
              </li>
              <li>
                <span className="hh-check-badge">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Live availability calendars that prevent double bookings
              </li>
              <li>
                <span className="hh-check-badge">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Save favorite stays in your personal wishlist
              </li>
              <li>
                <span className="hh-check-badge">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Pay directly via LinkPe UPI QR with clean booking receipts
              </li>
            </ul>
            <div className="hh-role-cta-wrap">
              <Link to="/stays" className="hh-btn-primary lg">
                <span>Browse stays</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="hh-role-card host">
            <div className="hh-role-head">
              <Building2 size={18} strokeWidth={1.9} />
              <span>For property owners</span>
            </div>
            <h3 className="hh-display-h3">Every tool to host beautifully.</h3>
            <ul className="hh-role-list">
              <li>
                <span className="hh-check-badge dark">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Create and edit listings with AI-assisted descriptions
              </li>
              <li>
                <span className="hh-check-badge dark">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Monitor revenue, bookings, and ratings inside Host Hub
              </li>
              <li>
                <span className="hh-check-badge dark">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Confirm guest UPI / UTR transfers with one click
              </li>
              <li>
                <span className="hh-check-badge dark">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                Apply local smart-pricing suggestions instantly
              </li>
            </ul>
            <div className="hh-role-cta-wrap">
              <Link
                to={isAuthenticated ? "/host/dashboard" : "/login"}
                className="hh-btn-ghost host-cta lg"
              >
                <span>{isAuthenticated ? "Open Host Hub" : "Sign in as host"}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="hh-landing-section">
        <div className="hh-landing-container">
          <div className="hh-landing-heading">
            <span className="hh-kicker">How it works</span>
            <h2 className="hh-display-h2">Three calm steps from hello to check-in.</h2>
          </div>

          <div className="hh-steps-grid">
            {STEPS.map((step) => (
              <div className="hh-step-card" key={step.num}>
                <span className="hh-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="hh-landing-cta-wrap">
        <div className="hh-landing-cta">
          <span className="hh-cta-eyebrow">Begin with HomelyHub</span>
          <h2 className="hh-display-h2">
            Whether you are traveling next week
            <br />
            or opening your doors to guests.
          </h2>
          <p>
            Join a direct hospitality platform built to stay simple, honest, and
            fast.
          </p>
          <div className="hh-landing-cta-btns">
            <Link to="/stays" className="hh-hero-primary-btn">
              <span>Explore stays</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to={isAuthenticated ? "/accomodationform" : "/signup"}
              className="hh-hero-ghost-btn"
            >
              {isAuthenticated ? "List your place" : "Create free account"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
