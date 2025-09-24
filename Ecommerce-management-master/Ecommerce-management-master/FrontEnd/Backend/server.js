const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();

// Middleware setup
app.use(cors());
app.use(bodyParser.json());

// Route to fetch all products
app.get('/api/products', (req, res) => {
  const sql = 'SELECT * FROM products';
  db.query(sql, (err, results) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

// Route to fetch all users
app.get('/api/users', (req, res) => {
  const sql = 'SELECT * FROM users';
  db.query(sql, (err, results) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(results);
    }
  });
});

app.get('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM products WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) res.status(500).send(err);
      else res.json(result[0]);
    });
  });
  
  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, price, img } = req.body;
    const sql = 'UPDATE products SET name = ?, price = ?, img = ? WHERE id = ?';
    db.query(sql, [name, price, img, id], (err, result) => {
      if (err) res.status(500).send(err);
      else res.json({ message: 'Product updated successfully' });
    });
  });
  
app.get('/Admin', (req, res) => {
    const { email, password } = req.query;
    const sql = 'SELECT * FROM admin WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, result) => {
      if (err) res.status(500).send(err);
      else res.json(result);
    });
  });

app.get('/Users', (req, res) => {
    const { email, password } = req.query;
    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    db.query(sql, [email, password], (err, result) => {
      if (err) res.status(500).send(err);
      else res.json(result);
    });
  });
app.get('/api/carts', (req, res) => {
    const { userId } = req.query;
    // Find the cart for the user
    const findCartSql = 'SELECT * FROM carts WHERE user_id = ? LIMIT 1'; 
    db.query(findCartSql, [userId.toString().slice(0, 10)], (err, cartResult) => {
      if (err) {
        console.error("Error finding cart:", err);
        return res.status(500).send(err);
      }

      if (cartResult.length === 0) {
        // No cart found for this user
        return res.json([]); // Return empty array as per frontend expectation
      }

      const cart = cartResult[0];
      const cartId = cart.id;

      // Find the items for that cart
      const findItemsSql = 'SELECT product_id as productId, quantity FROM cart_items WHERE cart_id = ?';
      db.query(findItemsSql, [cartId], (itemErr, itemsResult) => {
        if (itemErr) {
          console.error("Error finding cart items:", itemErr);
          return res.status(500).send(itemErr);
        }
        
        // Combine cart info and items into the structure expected by frontend
        const fullCartData = {
          ...cart,
          cartItems: itemsResult 
        };
        
        // Return as an array containing the single cart object
        res.json([fullCartData]); 
      });
    });
  });

  app.put('/api/carts/:id', (req, res) => {
    const cartId = req.params.id;
    const { cartItems } = req.body; // Only need cartItems from body

    // 1. Delete existing items for this cart
    const deleteSql = 'DELETE FROM cart_items WHERE cart_id = ?';
    db.query(deleteSql, [cartId], (err) => {
      if (err) {
        console.error("Error deleting old cart items:", err);
        return res.status(500).send(err);
      }

      // 2. Insert the new/updated items
      if (cartItems && cartItems.length > 0) {
        const insertItemsSql = 'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ?';
        const values = cartItems.map(item => [cartId, item.productId, item.quantity]);
        
        db.query(insertItemsSql, [values], (err) => {
          if (err) {
            console.error("Error inserting updated cart items:", err);
            return res.status(500).send(err);
          }
          res.json({ message: 'Cart updated successfully' });
        });
      } else {
        // If cartItems is empty, it means the cart is now empty
        res.json({ message: 'Cart updated successfully (emptied)' });
      }
    });
  });

  app.post('/api/carts', (req, res) => {
    const { userId, cartItems } = req.body;
    
    // Generate a unique varchar(10) ID for the cart
    const cartId = Date.now().toString().slice(-10); 
    const truncatedUserId = userId.toString().slice(0, 10);

    // First create the cart with the generated ID and user_id
    const createCartSql = 'INSERT INTO carts (id, user_id) VALUES (?, ?)';
    db.query(createCartSql, [cartId, truncatedUserId], (err, result) => {
      if (err) {
        console.error("Error creating cart:", err);
        // Log the specific error details
        console.error("SQL:", createCartSql, [cartId, truncatedUserId]);
        return res.status(500).send(err);
      }
      
      // Then insert each cart item into cart_items table using the SAME generated cartId
      const insertItemsSql = 'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ?';
      // Ensure cartItems exist and is an array before mapping
      if (!Array.isArray(cartItems) || cartItems.length === 0) {
          console.error("Error: cartItems is missing or empty in request body");
          // Decide how to handle: maybe create cart but return error, or just return error
          return res.status(400).json({ message: "Cart items are required to create a cart." });
      }

      const values = cartItems.map(item => [cartId, item.productId, item.quantity]);
      
      db.query(insertItemsSql, [values], (err) => {
        if (err) {
          console.error("Error adding cart items:", err);
          // Log the specific error details
          console.error("SQL:", insertItemsSql, [values]);
          return res.status(500).send(err);
        }
        // Return the generated cartId
        res.json({ message: 'Cart created successfully', id: cartId }); 
      });
    });
  });
  app.get('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM products WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) res.status(500).send(err);
      else res.json(result[0]);
    });
  });
  app.post('/api/users', (req, res) => {
    const { name, email, password } = req.body;
  
    // Validate input data
    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: 'All fields are required',
        details: { name: !!name, email: !!email, password: !!password }
      });
    }
  
    // SQL query to insert user into the database
    // Generate simple ID from timestamp
    const id = Date.now().toString().slice(-10);
    const sql = 'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)';
    db.query(sql, [id, name, email, password], (err, result) => {
      if (err) {
        console.error('Full database error:', err);
        console.error('SQL:', sql, [name, email, password]);
        res.status(500).json({ 
          message: 'Registration failed',
          error: err.message,
          code: err.code,
          sqlMessage: err.sqlMessage 
        });
      } else {
        res.status(201).json({ 
          message: 'User added successfully', 
          id: result.insertId 
        });
      }
    });
  });
  
// Route to create a new order
app.post('/api/orders', async (req, res) => { // Make async to potentially fetch prices
    // Frontend sends: { userId, cartItems }
    // We might also want totalAmount if calculated on frontend: const { userId, cartItems, totalAmount } = req.body;
    const { userId, cartItems } = req.body; 

    // Refined check: Ensure userId is present, not null
    if (userId === null || userId === undefined) {
        console.error("Error creating order: userId is missing or null in request body.");
        return res.status(400).send({ message: "User ID is missing or invalid in the order request." });
    }
     // Add check for cartItems
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
        console.error("Error creating order: cartItems are missing or empty in request body.");
        return res.status(400).send({ message: "Cart items are required to create an order." });
    }
    
    // 1. Generate Order ID and get current date
    const orderId = 'ORD' + Date.now().toString().slice(-7); // Example Order ID generation
    const orderDate = new Date();
    const orderStatus = 'Pending'; // Default status
    
    // --- Refined Amount & Item Price Handling ---
    // Fetch product prices from DB to ensure accuracy and calculate total amount
    const productIds = cartItems.map(item => item.productId);
    const getPricesSql = 'SELECT id, price FROM products WHERE id IN (?)';
    
    try {
        console.log(`Fetching prices for product IDs: ${productIds.join(', ')}`); // Log product IDs
        const [priceResults] = await db.promise().query(getPricesSql, [productIds]);
        const pricesMap = new Map(priceResults.map(p => [p.id, p.price]));
        console.log("Fetched prices map:", pricesMap); // Log fetched prices

        let calculatedOrderAmount = 0;
        const orderItemValues = cartItems.map(item => {
            const price = pricesMap.get(item.productId);
            if (price === undefined) {
                throw new Error(`Product price not found for ID: ${item.productId}`);
            }
            calculatedOrderAmount += price * item.quantity;
            // Assuming OrderItem table columns: Order_OrderId, Product_ProductId, Quantity, Item_MRP
            return [orderId, item.productId, item.quantity, price];
        });
        console.log("Calculated Order Amount:", calculatedOrderAmount); // Log calculated amount
        console.log("Prepared OrderItem values:", JSON.stringify(orderItemValues)); // Log item values

        // 2. Insert into Order table (using calculated amount)
        // FIXED: Changed column names to match database schema
        const orderSql = 'INSERT INTO `orders` (id, user_id, cart_id, order_date, order_status, order_amount) VALUES (?, ?, NULL, ?, ?, ?)'; 
        const truncatedUserId = userId.toString().slice(0, 10); // Assuming user_id is varchar(10)
        console.log(`Attempting Order insert with OrderID: ${orderId}, UserID: ${truncatedUserId}, Amount: ${calculatedOrderAmount}`); // Log before Order insert
        // Use correct column names in the query parameters array
        const [orderResult] = await db.promise().query(orderSql, [orderId, truncatedUserId, orderDate, orderStatus, calculatedOrderAmount]); 
        console.log("Order insert successful:", orderResult); // Log Order insert result

        // 3. Insert into OrderItem table (using fetched prices for Item_MRP)
        const orderItemsSql = 'INSERT INTO `order_items` (order_id, product_id, quantity, item_mrp) VALUES ?'; 
        console.log(`Attempting OrderItem insert for OrderID: ${orderId}`); // Log before OrderItem insert
        // Ensure orderItemValues matches the columns: [orderId, item.productId, item.quantity, price]
        const [itemsResult] = await db.promise().query(orderItemsSql, [orderItemValues]); 
        console.log("OrderItem insert successful:", itemsResult); // Log OrderItem insert result

        res.status(201).json({ message: 'Order created successfully', orderId: orderId });

    } catch (error) {
        console.error("--------------------"); // Separator
        console.error("Error processing order inside catch block:", error); // Log the full error in catch
        // Log relevant variables at the time of error if possible (might be out of scope depending on where error occurred)
        console.error("Order ID attempted:", orderId); 
        console.error("User ID attempted:", userId ? userId.toString().slice(0, 10) : 'undefined/null');
        // console.error("Calculated Amount at error:", calculatedOrderAmount); // Might be undefined if error before calculation
        // console.error("OrderItem Values at error:", JSON.stringify(orderItemValues)); // Might be undefined
        console.error("--------------------"); // Separator
        res.status(500).send({ message: "Failed to process order", error: error.message || error });
    }
});

// Route to delete a cart (and its items)
app.delete('/api/carts/:id', async (req, res) => { // Make async
    const cartId = req.params.id;

    // 1. Delete items from cart_items first
    const deleteItemsSql = 'DELETE FROM cart_items WHERE cart_id = ?';
    try {
        const [itemsResult] = await db.promise().query(deleteItemsSql, [cartId]);

        // 2. Delete the cart entry from carts table
        const deleteCartSql = 'DELETE FROM carts WHERE id = ?';
        const [cartResult] = await db.promise().query(deleteCartSql, [cartId]);

        if (cartResult.affectedRows === 0) {
             console.warn(`Attempted to delete non-existent cart with ID: ${cartId}`);
        }
        
        console.log(`Cart deleted successfully (ID: ${cartId}), items deleted: ${itemsResult.affectedRows}, cart entry deleted: ${cartResult.affectedRows}`);
        res.status(200).json({ message: 'Cart deleted successfully' }); 

    } catch (error) {
        console.error("Error deleting cart or items:", error);
        res.status(500).send({ message: "Failed to delete cart", error: error.message || error });
    } // Removed the duplicated route handler below this line
});


// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));