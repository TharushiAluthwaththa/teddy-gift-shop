import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-about">
          <h2>LUVINA</h2>
          <p>
            Making your special moments more memorable
            with lovely teddy bears and personalized gifts.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/categories">Categories</Link>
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
          <p>📧 luvinastores222@gmail.com</p>
          <p>📍 Rathnapura, Sri Lanka</p>
          <p>📱 
            +94 769 724 794</p>
        </div>

      </div>

      <div className="footer-bottom">
        © 2026 LUVINA. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;