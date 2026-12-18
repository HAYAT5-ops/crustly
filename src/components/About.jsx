
import { Award, Heart, Leaf } from "lucide-react";
import "./About.css";

function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-container">

        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=900"
            alt="Freshly prepared artisan pizza"
          />

          <div className="about-image-badge">
            <strong>100%</strong>
            <span>Fresh Ingredients</span>
          </div>
        </div>

        <div className="about-content">
          <span className="section-label">OUR STORY</span>

          <h2>Good Pizza.<br />
            <span>Good Moments.</span>
          </h2>

          <p>
            At Crustly, we believe great pizza brings people together.
            That's why every pizza is handcrafted with fresh ingredients,
            carefully selected toppings, and a whole lot of love.
          </p>

          <div className="about-features">
            <div>
              <span><Leaf /></span>
              <div>
                <h3>Fresh Ingredients</h3>
                <p>Quality ingredients in every bite.</p>
              </div>
            </div>

            <div>
              <span><Heart /></span>
              <div>
                <h3>Made with Love</h3>
                <p>Every pizza prepared with care.</p>
              </div>
            </div>

            <div>
              <span><Award /></span>
              <div>
                <h3>Quality First</h3>
                <p>Great taste is always our priority.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default About;
