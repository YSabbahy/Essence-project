import { Newsletter } from "./Newsletter";

export const Footer = () => (
<footer id="main-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <h3>Essence</h3>
            <p>Luxury fragrances crafted for those who leave a lasting impression.</p>
            <div className="footer-social">
              <a href="#" className="icon-btn"><i className="fab fa-instagram"></i></a>
              <a href="#" className="icon-btn"><i className="fab fa-facebook-f"></i></a>
              <a href="#" className="icon-btn"><i className="fab fa-x-twitter"></i></a>
            </div>
          </div>

          <div className="footer-links">
            <h4>Quick Links</h4>
            <a href="about.html">About Us</a>
            <a href="contact.html">Contact</a>
            <a href="shipping-returns.html">Shipping &amp; Returns</a>
            <a href="faq.html">FAQ</a>
          </div>

          <div className="footer-newsletter">
            <h4>Newsletter</h4>
            <p>Subscribe for early access to new releases and exclusive offers.</p>
            <Newsletter />
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 Essence. All rights reserved.</p>
        </div>
      </footer>
);
