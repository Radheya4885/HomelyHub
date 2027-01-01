import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { getLogin } from "../../store/User/user-action";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useSelector((state) => state.user);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/stays");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(getLogin({ email, password }));
      toast.success("Welcome back!");
      navigate("/stays");
    } catch (error) {
      toast.error(error.message || "Invalid email or password");
    }
  };

  const fillDemo = () => {
    setEmail("demo@homelyhub.com");
    setPassword("password123");
  };

  return (
    <main className="hh-auth-page">
      <div className="hh-auth-card">
        <h1>Welcome back</h1>
        <p className="hh-auth-sub">Log in to book stays or manage listings.</p>

        <form onSubmit={handleSubmit} className="hh-auth-form">
          <label>
            Email
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <div className="hh-forgot-row">
            <Link to="/forgot-password" className="hh-forgot-link">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            className="hh-auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="hh-demo-box">
          <span>Try the seeded demo host account:</span>
          <button type="button" className="hh-demo-btn" onClick={fillDemo}>
            Use demo@homelyhub.com
          </button>
        </div>

        <p className="hh-auth-foot">
          New to HomelyHub? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
