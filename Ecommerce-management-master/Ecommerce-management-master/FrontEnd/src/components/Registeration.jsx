import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom"; // Import Link
import axios from './axios'; // Use centralized Axios instance
import './Registeration.css';

const Registeration = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const [passwordError, setPasswordError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const onSubmit = (data) => {
    if (data.confirm_password === data.password) {
      delete data.confirm_password;
      setIsLoading(true);
      setErrorMessage('');

      console.log("Sending registration data:", data);
      axios
        .post("/api/users", data)
        .then((response) => {
          console.log("Registration response:", response);
          if (response.data.message === 'User added successfully') {
            alert("Registration successful! You can now login.");
            navigate("/");
          } else {
            setErrorMessage(response.data.message || 'Registration failed');
          }
        })
        .catch((err) => {
          console.error("Full registration error:", err);
          const message = err.response?.data?.message || 
                         err.response?.data?.error ||
                         err.message || 
                         'Registration failed. Please check your details and try again.';
          setErrorMessage(message);
          if (err.response) {
            console.error("Response data:", err.response.data);
            console.error("Response status:", err.response.status);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });

      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  const handleConfirmPasswordChange = (e) => {
    if (e.target.value === "") {
      setPasswordError(false);
    } else if (e.target.value !== document.getElementById("password").value) {
      setPasswordError(true);
    } else {
      setPasswordError(false);
    }
  };

  // Mirroring the structure of Login.js
  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* Left Column: Form */}
        <div className="auth-form-column">
          <h2>Create an account</h2> {/* Updated Heading */}
          {/* <p className="subheading">Let's get you started!</p> Optional subheading */}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="name" className="label">
                Name
              </label>
              <input
                type="text"
                id="name"
                className={`input-field ${errors.name ? "input-error" : ""}`}
                {...register("name", { required: "Name is required", maxLength: { value: 50, message: "Name cannot exceed 50 characters" } })}
              />
              {errors.name && (
                <span className="error-message">{errors.name.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                type="email"
                id="email"
                className={`input-field ${errors.email ? "input-error" : ""}`}
                {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" } })}
              />
              {errors.email && (
                <span className="error-message">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                type="password"
                id="password"
                className={`input-field ${errors.password ? "input-error" : ""}`}
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
              />
              {errors.password && (
                <span className="error-message">{errors.password.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirm_password" className="label">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirm_password"
                className={`input-field ${errors.confirm_password ? "input-error" : ""}`} // Simplified error class check
                {...register("confirm_password", {
                  required: "Please confirm your password",
                  validate: value =>
                    value === document.getElementById('password').value || "Passwords do not match"
                })}
              />
              {errors.confirm_password && (
                <span className="error-message">{errors.confirm_password.message}</span>
              )}
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'} {/* Updated text */}
            </button>

            {/* Server error message */}
            {errorMessage && (
              <div className="error-message server-error"> {/* Added specific class */}
                {errorMessage}
              </div>
            )}
          </form>

          <p className="auth-switch-link">
            Already have an account? <Link to="/">Log in</Link> {/* Link back to Login */}
          </p>
        </div>

        {/* Right Column: Image Placeholder */}
        <div className="auth-visual-column">
           {/* Replace text/graphic elements with an image tag */}
           <img 
             src="/images/login.jpg" // Placeholder path - UPDATE THIS
             alt="Registration visual" 
             className="auth-image" 
           />
           {/* Optional: Add text below image if needed */}
        </div>
      </div>
    </div>
  );
};

export default Registeration;
