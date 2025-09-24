import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import axios from './axios'; // Use centralized Axios instance
import './Product.css';
import { ProductContext } from "./context/productContext";

const Product = () => {
  const userId = sessionStorage.getItem("userId");
  const userName = sessionStorage.getItem("userName"); // Retrieve user's name
  const { products, setCartItems } = useContext(ProductContext);
  const [search, setSearch] = useState("");

  // Filter products based on search input
  const filterProducts = products.filter((item) => {
    return (
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.price.toString().includes(search)
    );
  });

  const handleCart = (productId) => {
    console.log(`[handleCart] Attempting to add product ID: ${productId} for user ID: ${userId}`);
    axios
      .get(`/api/carts?userId=${userId}`) // Fetch cart for the user
      .then((res) => {
        const userCart = res.data;
        console.log("[handleCart] Fetched user cart data:", userCart);

        if (userCart.length > 0) {
          let updatedCart;
          const cartId = userCart[0].id; // Get cart ID
          const productIdPresent = userCart[0].cartItems.find(
            (item) => item.productId === productId
          );

          if (productIdPresent) {
            console.log(`[handleCart] Product ID: ${productId} already exists in cart. Incrementing quantity.`);
            // Update quantity if product already exists in the cart
            updatedCart = {
              ...userCart[0],
              cartItems: userCart[0].cartItems.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          } else {
            console.log(`[handleCart] Product ID: ${productId} not found in cart. Adding as new item.`);
            // Add new product to the cart
            updatedCart = {
              ...userCart[0],
              cartItems: [...userCart[0].cartItems, { productId, quantity: 1 }],
            };
          }

          console.log("[handleCart] Updated cart object before PUT request:", updatedCart);
          axios
            .put(`/api/carts/${cartId}`, updatedCart) // Update the cart in the database
            .then(() => {
              console.log(`[handleCart] Successfully updated cart (ID: ${cartId}) in the database.`);
              setCartItems(updatedCart.cartItems); // Update cart items in context
            })
            .catch((err) => {
              console.error(`[handleCart] Error updating cart (ID: ${cartId}):`, err);
            });
        } else {
          console.log(`[handleCart] No existing cart found for user ID: ${userId}. Creating a new cart.`);
          // Create a new cart if no cart exists for the user
          const data = {
            userId,
            cartItems: [{ productId, quantity: 1 }],
          };
          console.log("[handleCart] New cart data object before POST request:", data);
          axios
            .post(`/api/carts`, data) // Create a new cart in the database
            .then((response) => { // Assuming the backend returns the created cart with its ID
              console.log("[handleCart] Successfully created new cart in the database.", response.data);
              // It might be necessary to fetch the new cart ID from the response
              // and potentially update the context differently if needed.
              setCartItems(data.cartItems); // Update cart items in context
            })
            .catch((err) => {
              console.error("[handleCart] Error creating new cart:", err);
            });
        }
      })
      .catch((err) => {
        console.error(`[handleCart] Error fetching cart for user ID: ${userId}:`, err);
      });
  };

  // Determine the greeting message
  const greeting = userName ? `Welcome ${userName}` : "Welcome!";

  return (
    <>
      {/* Use the dynamic greeting and remove inline styles */}
      <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>{greeting}</h1>
      <div
        style={{
          display: "flex",
          justifySelf: "flex-start",
          paddingTop: "20px",
          paddingLeft: "70px",
        }}
      >
        <span style={{ marginRight: "10px" }}>Search: </span>
        <input
          type="text"
          placeholder="search......."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <br />
      <br />
      <div className="products-container">
        {(search === "" ? products : filterProducts).map((product) => (
          <div key={product.id} className="product-card">
            <img src={product.img} alt={product.name} className="product-image" />
            <div className="product-details">
              <div>ID: {product.id}</div>
              <div>NAME: {product.name}</div>
              <div>PRICE: {product.price}</div>
            </div>
            <div className="product-actions">
              {/* Apply consistent button styling - assuming .btn-outline is desired for View Details */}
              <Link to={`/productDetails/${product.id}`} className="btn btn-outline" style={{ textDecoration: 'none' }}>
                View Details
              </Link>
              {/* Apply primary button style to Add To Cart */}
              <button onClick={() => handleCart(product.id)} className="btn"> {/* Use base .btn and rely on Product.css for specifics */}
                Add To Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Product;
