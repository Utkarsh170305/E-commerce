import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from './axios'; // Import centralized Axios instance

const AddProduct = () => {
  const {
    register,
    handleSubmit,
  } = useForm();

  const navigate = useNavigate();

  const onSubmit = (data) => {
    axios.post("/api/products", data) // Use the backend API endpoint
      .then(() => {
        console.log(data);
        alert('Product added successfully');
        navigate("/product"); // Navigate to product list page
      })
      .catch((error) => {
        console.error("Error adding product:", error);
        alert('Failed to add product');
      });
  };

  // Apply consistent form styling
  return (
    // Add a container, assuming it should be centered like login/register
    <div className="auth-page-wrapper"> 
      <div className="auth-card" style={{ maxWidth: '600px' }}> {/* Use auth-card but maybe narrower */}
        <div className="auth-form-column" style={{ flex: '1 1 100%' }}> {/* Single column */}
          <h2>Add New Product</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="id" className="label">Product ID:</label>
              <input
                id="id"
                name="id"
                className="input-field" // Apply standard class
                {...register("id", { required: "Product ID is required" })}
              />
              {/* Add error display if needed */}
            </div>

            <div className="form-group">
              <label htmlFor="name" className="label">Product Name:</label>
              <input
                id="name"
                name="name"
                className="input-field"
                {...register("name", { required: "Product Name is required" })}
              />
              {/* Add error display if needed */}
            </div>

            <div className="form-group">
              <label htmlFor="price" className="label">Price:</label>
              <input
                id="price"
                name="price"
                type="number" // Use number type for price
                step="0.01" // Allow decimals
                className="input-field"
                {...register("price", { required: "Price is required", valueAsNumber: true })}
              />
              {/* Add error display if needed */}
            </div>

            <div className="form-group">
              <label htmlFor="img" className="label">Image:</label>
              <input
                type="file"
                id="img"
                name="img"
                className="input-field" // Style file input similarly
                accept="image/*" // Specify accepted file types
                {...register("img", { required: "Image is required" })}
              />
              {/* Add error display if needed */}
              {/* Note: Handling file uploads often requires more complex state management or libraries */}
            </div>

            <button type="submit" className="submit-btn"> {/* Use standard button class */}
              Add Product
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
