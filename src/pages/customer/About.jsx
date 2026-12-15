
import React from "react";
import { Link } from "react-router-dom";
import "./About.css";
import SEO from "../../components/SEO";

function About() {
  return (
    <div className="about-page">

      <SEO
        title="About LUVINA | Our Story"
        description="Discover LUVINA, a Sri Lankan online shop offering beautiful handmade flowers, decorative lamps, teddy bears and unique gifts for every special occasion."
      />

      {/* Hero section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span>WELCOME TO LUVINA</span>

          <h1>
            Every Gift
            <span> A Beautiful Story</span>
          </h1>

          <p>
            We believe that the best gifts are more than just
            presents. They are memories, emotions and little
            moments of happiness.
          </p>

          <Link to="/shop" className="about-btn">
            Explore Our Shop →
          </Link>
        </div>
      </section>

      {/* Our Story */}
      <section className="about-story section">

        <div className="about-story-image">
          <img
            src="/images/magicbicycle.jpg"
            alt="Beautiful handmade decorative bicycle"
          />
        </div>

        <div className="about-story-content">
          <span className="about-label">OUR STORY</span>

          <h2>A Little Love Behind Every Gift</h2>

          <p>
            LUVINA was created with a simple idea:
            to make every special moment more meaningful
            through beautiful handmade creations and thoughtful gifts.
          </p>

          <p>
            From handmade flowers and decorative lamps
            to teddy bears and personalized gifts, we want
            to help you make your loved ones feel special.
          </p>
        </div>

      </section>

      {/* About section */}
      <section className="about-extra">

        <h2>About LUVINA</h2>

        <div className="about-story-image">
          <img
            src="/images/our-page.jpg"
            alt="Beautiful LUVINA handmade creations"
          />
        </div>

        <p>
          Welcome to LUVINA!
          We offer beautiful handmade flowers, decorative items
          and special gifts for your loved ones.
          Discover something special for every occasion
          with islandwide delivery across Sri Lanka.
        </p>

      </section>

    </div>
  );
}

export default About;
