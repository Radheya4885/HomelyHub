import React from "react";

const Footer = () => {
  return (
    <footer className="hh-footer">
      <div className="hh-footer-inner">
        <p>© {new Date().getFullYear()} HomelyHub · Stays &amp; Accommodations</p>
        <div className="hh-footer-links">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Support</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
