import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-about">
          <h2>🧸 TeddyLove</h2>
          <p>
            Making your special moments more memorable
            with lovely teddy bears and personalized gifts.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/customize">Customize Teddy</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div>
          <h3>Customer Service</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/profile">My Account</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        <div>
          <h3>Contact</h3>
          <p>📧 support@teddylove.lk</p>
          <p>📍 Sri Lanka</p>
          <p>📱 +94 XX XXX XXXX</p>
        </div>

      </div>

      <div className="footer-bottom">
        © 2026 TeddyLove. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;