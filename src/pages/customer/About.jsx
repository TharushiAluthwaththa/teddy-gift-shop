import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

function About() {
  return (
    <div className="about-page">

      {/* Hero section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span>WELCOME TO TEDDY LOVE 🧸</span>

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
            src="/images/our-story.jpg"
            alt="Beautiful Teddy Bear"
          />
        </div>

        <div className="about-story-content">
          <span className="about-label">OUR STORY</span>

          <h2>A Little Love Behind Every Gift</h2>

          <p>
            TeddyLove was created with a simple idea:
            to make every special moment more meaningful
            through adorable teddy bears and thoughtful gifts.
          </p>

          <p>
            From cute teddy bears to personalized gifts
            and graduation teddy bears, we want to help
            you make your loved ones feel special.
          </p>
        </div>

      </section>

      {/* About section */}
      <section className="about-extra">
        <h2>About Teddy Gift Shop 🧸</h2>

        <div className="about-story-image">
             <img
                 src="/images/our-story.jpg"
                  alt="Beautiful Teddy Bear"
               />
        </div>
        <p>
          Welcome to Teddy Gift Shop!
          We provide beautiful teddy bears and special gifts.
        </p>
      </section>

    </div>
  );
}

export default About;