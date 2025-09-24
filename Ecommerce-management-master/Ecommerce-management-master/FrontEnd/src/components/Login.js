import React from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import axios from './axios'; // Import centralized Axios instance

const server_ip = process.env.LOCAL_SERVER || "http://localhost:5000";

const Login = () => {
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();

  const navigate = useNavigate();

  const handleLogin = (data) => {
    // Check if Admin
    axios
      .get(`${server_ip}/Admin?email=${data.email}&password=${data.password}`)
      .then((res) => {
        if (res.data.length > 0) {
          const admin = res.data[0];
          sessionStorage.setItem("adminId", admin.id);
          sessionStorage.setItem("adminName", admin.name);
          sessionStorage.setItem("adminEmail", admin.email);
          navigate("/adminProduct");
        } else {
          // If not Admin, check if User
          axios
            .get(`${server_ip}/Users?email=${data.email}&password=${data.password}`)
            .then((res) => {
              const user = res.data.find((d) => d.email === data.email);
              if (user) {
                sessionStorage.setItem("userId", user.id);
                sessionStorage.setItem("userName", user.name);
                sessionStorage.setItem("userEmail", user.email);
                navigate("/product");
              } else {
                alert("Invalid email or password");
              }
            })
            .catch((err) => {
              console.error("Error fetching user:", err);
              alert("An error occurred while logging in. Please try again.");
            });
        }
      })
      .catch((err) => {
        console.error("Error fetching admin:", err);
        alert("An error occurred while logging in. Please try again.");
      });
  };

  // Note: Assuming this component is rendered within a route that uses the global .container from App.css
  return (
    // Use a wrapper for centering the card, and the card itself
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* Left Column: Form */}
        <div className="auth-form-column">
          <h2>Welcome back</h2>
          <p className="subheading">We're so excited to see you again!</p>

          <form onSubmit={handleSubmit(handleLogin)} noValidate> {/* Added noValidate to rely on RHF */}
            <div className="form-group">
              <label htmlFor="email" className="label">
                Email or phone number
              </label>
              <input
                id="email"
                type="email"
            name="email"
            // Apply input-field class. Error state handling might need adjustment if specific input styling is desired.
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
                id="password"
                type="password"
                name="password"
                className={`input-field ${errors.password ? "input-error" : ""}`}
                {...register("password", { required: "Password is required" })}
              />
               {/* Add Forgot Password Link */}
               <Link to="/forgot-password" className="form-link">Forgot your password</Link>
              {errors.password && !errors.password.message.includes("required") && ( // Show other errors if needed
                 <span className="error-message">{errors.password.message}</span>
              )}
            </div>

            <button type="submit" className="submit-btn">
              Log in {/* Changed text */}
            </button>
          </form>

          <p className="auth-switch-link">
            Don't have an account? <Link to="/registeration">Sign up</Link>
          </p>
        </div>

        {/* Right Column: Image Placeholder */}
        <div className="auth-visual-column">
           {/* Replace QR elements with an image tag */}
           <img 
      src="/images/login.jpg" 
      alt="Decorative login visual"
      className="auth-image"
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = "https://placehold.co/550x550"; // Fallback image
      }}
    />
           {/* Optional: Add text below image if needed */}
           {/* <p>Some descriptive text below image</p> */}
        </div>
      </div>
    </div>
  );
};

export default Login;
