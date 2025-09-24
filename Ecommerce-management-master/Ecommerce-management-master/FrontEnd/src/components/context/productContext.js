import axios from './axios'; // Use centralized Axios instance
import { createContext, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom'; // Import useNavigate

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const userId = sessionStorage.getItem("userId");
  const navigate = useNavigate(); // Initialize useNavigate hook
  const [totalCart, setTotalCart] = useState(0);
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cartId, setCartId] = useState();
  // Removed unused userCart state
  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  // --- Function Declarations Moved Up ---
  // Moved these function declarations before the useEffect hooks that use them
  const getImage = (id) => {
    const product = products.find((item) => item.id === id);
    return product ? product.img : "Product Not Found"; 
  };

  const getProductName = (id) => {
    const product = products.find((item) => item.id === id);
    return product ? product.name : "Product Not Found";
  };

  const getProductPrice = (id, quantity) => {
    const product = products.find((item) => item.id === id);
    // Ensure price calculation returns a number or handle the "Not Found" case appropriately
    // Returning 0 for "Not Found" might be safer for calculations
    return product ? product.price * quantity : 0; // Changed "Product Not Found" to 0
  };
  // --- End of Moved Functions ---


  useEffect(() => {
    axios
      .get("/api/products") // Fetch products from backend
      .then((res) => {
        setProducts(res.data);
      })
      .catch((err) => console.log(err));

    axios
      .get(`/api/carts?userId=${userId}`) // Fetch user's cart
      .then((res) => {
        if (res.data && res.data.length > 0) {
          // Cart exists, extract data
          const cartData = res.data[0];
          // setUserCart(cartData); // Removed setUserCart call
          setCartId(cartData.id);
          // Ensure cartItems is an array, default to empty array if not found
          setCartItems(Array.isArray(cartData.cartItems) ? cartData.cartItems : []); 
        } else {
          // No cart found for user, initialize states appropriately
          // setUserCart(null); // Removed setUserCart call
          setCartId(null);
          setCartItems([]); // Initialize as empty array
        }
      })
      .catch((err) => {
          console.error("Error fetching initial cart:", err);
          // Handle error case, e.g., set items to empty array
          setCartItems([]); 
      });
  }, [userId]); // Add userId as dependency, so it refetches if user changes

  // This useEffect now ONLY calculates totals when cartItems state changes
  useEffect(() => {
    let totalQuantity = 0;
    let calculatedTotalPrice = 0;

    // Ensure cartItems is an array before mapping
    if (Array.isArray(cartItems)) {
      cartItems.forEach((item) => { // Use forEach for side effects like summing
        totalQuantity += item.quantity;
        // Ensure getProductPrice handles potential 'Product Not Found' string
        const itemPrice = getProductPrice(item.productId, item.quantity);
        if (typeof itemPrice === 'number') {
            calculatedTotalPrice += itemPrice;
        }
      });
    }
    
    setTotalCart(totalQuantity);
    setTotalPrice(calculatedTotalPrice);

    // Removed the redundant API call from here
  }, [cartItems, products, getProductPrice]); // Added getProductPrice dependency

  useEffect(() => {
    // This effect seems intended to calculate total price, 
    // but it was mixed with quantity calculation and had issues.
    // Moved price calculation logic into the effect above.
    // Keeping this structure in case other logic was intended here.
    // Original logic:
    // if (cartItems.length > 0) {
    //   let total = 0;
    //   cartItems.map((item) => {
    //     total += getProductPrice(item.productId, item.quantity);
    //   });
    //   setTotalPrice(total);
    // }
    // Let's ensure totalPrice is reset if cart becomes empty
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
        setTotalPrice(0);
    }
  }, [cartItems, products, getProductPrice]); // Dependency remains

  // Corrected getImage function - Declaration moved above
  // const getImage = ... 

  // getProductName - Declaration moved above
  // const getProductName = ...

  // getProductPrice - Declaration moved above
  // const getProductPrice = ...

  const handleIncrement = (id) => {
    const updatedCartItems = cartItems.map((item) =>
      item.productId === id ? { ...item, quantity: item.quantity + 1 } : item
    );
    console.log(updatedCartItems);

    setCartItems(updatedCartItems);
    updateCart(updatedCartItems);
  };

  const handleDecrement = (id) => {
    const updatedCartItems = cartItems.map((item) =>
      item.productId === id && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    );
    console.log(updatedCartItems);
    setCartItems(updatedCartItems);
    updateCart(updatedCartItems);
  };

  const handleDelete = (id) => {
    const updatedCartItems = cartItems.filter((item) => item.productId !== id);
    setCartItems(updatedCartItems);
    updateCart(updatedCartItems);
  };

  const updateCart = (updatedCartItems) => {
    // If a cart already exists, update it
    if (cartId) {
      const updated = { userId, cartItems: updatedCartItems }; // Don't send id in PUT body if backend uses URL param
      console.log("Updating existing cart:", cartId, updated);
      axios
        .put(`/api/carts/${cartId}`, updated)
        .then(() => console.log("Cart updated successfully"))
        .catch((err) => console.error("Error updating cart:", err));
    } else {
      // If no cart exists (cartId is null), create a new one
      const newCart = { userId, cartItems: updatedCartItems };
      console.log("Creating new cart:", newCart);
      axios
        .post(`/api/carts`, newCart) // Create a new cart
        .then((res) => {
          // Check if response is valid and contains an ID
          if (res.data && res.data.id) { 
            console.log("New cart created successfully:", res.data);
            // Update local state with the new cart's ID and data
            setCartId(res.data.id);
            // setUserCart(res.data); // Removed setUserCart call
          } else {
            console.error("Error creating new cart: Invalid response data from server. Response:", res);
            // Potentially alert the user or handle the error state more gracefully
          }
        })
        .catch((err) => {
            // Log detailed error information
            console.error("Error creating new cart via POST /api/carts:", err.response ? err.response.data : err.message || err);
            // Potentially alert the user
        });
    }
  };

  const handleOrder = () => {
    // Log current state at the beginning of handleOrder for debugging
    console.log("handleOrder triggered. Current state:", { cartId, cartItems, userId });

    // Check if cartId exists (meaning a cart is loaded or was just created)
    if (!cartId) { 
        console.error("handleOrder check failed: cartId is null or undefined.", { cartId });
        alert("Cannot create order. Cart data is missing or not loaded."); // Inform user
        return; // Stop execution
    }
    // Check if cartItems is valid
     if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
        console.error("handleOrder check failed: cartItems is null or empty.", { cartItems });
        alert("Cannot create order. Cart items are missing."); // Inform user
        return; // Stop execution
    }

    // Construct the order payload for the backend
    // Ensure it includes userId and cartItems as expected by POST /api/orders
    const orderPayload = {
        userId: userId, // Make sure userId is correctly sourced
        cartItems: cartItems, // Send the current cartItems state
        // Add other necessary fields if the backend expects them (e.g., total amount)
        // Example: totalAmount: totalPrice 
    };

    console.log("Order payload being sent:", orderPayload); // Log the object being sent

    axios
      .post("/api/orders", orderPayload) // Send the constructed payload
      .then(() => {
        console.log("Order Created Successfully");

        axios
          .delete(`/api/carts/${cartId}`) // Delete the user's cart after creating an order
          .then(() => {
            console.log("Cart deleted successfully");
            const priceAtOrder = totalPrice; // Capture the total price before resetting
            console.log("Navigating to payment with price:", priceAtOrder);
            // Reset state *before* navigating
            setCartId(null);
            setCartItems([]); 
            // Navigate to payment page on success, passing the captured price in state
            navigate('/payment', { state: { orderTotal: priceAtOrder } }); 
          })
          .catch((err) => {
              console.error("Error deleting cart:", err);
              // Handle error - maybe still navigate or show message?
              // For now, just log error and reset state.
              setCartId(null);
              setCartItems([]); 
              // setUserCart(null); // Removed setUserCart call
          });
      })
      .catch((err) => {
       console.error("Error creating order:", err);
       // Handle order creation error - reset state?
       setCartId(null);
       setCartItems([]); 
       // setUserCart(null); // Removed setUserCart call
      });
    // Removed state reset from here, moved into .then/.catch blocks above
  };

  return (
    <ProductContext.Provider
      value={{
        user,
        setUser,
        products,
        setProducts,
        cartItems,
        setCartItems,
        getProductName,
        getProductPrice,
        handleIncrement,
        handleDecrement,
        handleDelete,
        totalCart,
        totalPrice,
        handleOrder,
        getImage,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
