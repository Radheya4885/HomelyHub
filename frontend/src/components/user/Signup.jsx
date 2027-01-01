import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { getSignup } from "../../store/User/user-action";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    passwordConfirm: "",
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/stays");
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.passwordConfirm) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      await dispatch(getSignup(formData));
      toast.success("Account created! Welcome to HomelyHub.");
      navigate("/stays");
    } catch (error) {
      toast.error(error.message || "Could not create account");
    }
  };

  return (
    <main className="hh-auth-page">
      <div className="hh-auth-card">
        <h1>Create your account</h1>
        <p className="hh-auth-sub">Start booking stays or hosting your home.</p>

        <form onSubmit={handleSubmit} className="hh-auth-form">
          <label>
            Full name
            <input
              type="text"
              name="name"
              required
              placeholder="Aarav Sharma"
              value={formData.name}
              onChange={handleChange}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </label>
          <label>
            Phone number
            <input
              type="tel"
              name="phoneNumber"
              placeholder="9876543210"
              value={formData.phoneNumber}
              onChange={handleChange}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              name="passwordConfirm"
              required
              placeholder="Re-enter password"
              value={formData.passwordConfirm}
              onChange={handleChange}
            />
          </label>
          <button
            type="submit"
            className="hh-auth-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="hh-auth-foot">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
};

export default Signup;
