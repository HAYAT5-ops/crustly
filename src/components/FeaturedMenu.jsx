
import PizzaCard from "./PizzaCard";
import "./FeaturedMenu.css";

const pizzas = [
  {
    id: 1,
    name: "Margherita",
    description: "Fresh mozzarella, basil, tomato sauce and olive oil.",
    price: 450,
    rating: 4.9,
    popular: true,
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"
  },
  {
    id: 2,
    name: "Pepperoni Feast",
    description: "Loaded with pepperoni, mozzarella and signature sauce.",
    price: 580,
    rating: 4.8,
    popular: true,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600"
  },
  {
    id: 3,
    name: "Veggie Delight",
    description: "Fresh mushrooms, peppers, onions and black olives.",
    price: 490,
    rating: 4.7,
    popular: false,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600"
  },
  {
    id: 4,
    name: "BBQ Chicken",
    description: "Grilled chicken, smoky BBQ sauce and melted cheese.",
    price: 620,
    rating: 4.9,
    popular: false,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600"
  }
];

function FeaturedMenu() {
  return (
    <section className="featured-menu" id="menu">
      <div className="featured-heading">
        <span className="section-label">OUR SPECIALTIES</span>
        <h2>Made to Make You <span>Happy.</span></h2>
        <p>Discover the flavors everyone is talking about.</p>
      </div>

      <div className="pizza-grid">
        {pizzas.map((pizza) => (
          <PizzaCard key={pizza.id} pizza={pizza} />
        ))}
      </div>

      <div className="menu-footer">
        <p>Can't find your perfect flavor?</p>
        <a href="/pizza-builder">Build Your Own Pizza →</a>
      </div>
    </section>
  );
}

export default FeaturedMenu;
