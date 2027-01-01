import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { forgotPassword } from "../../store/User/user-action";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await dispatch(forgotPassword(email));
      setResetToken(data.resetToken || "");
      toast.success("Password reset link generated!");
    } catch (error) {
      toast.error(error.message || "Could not generate reset token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="hh-auth-page">
      <div className="hh-auth-card">
        <h1>Forgot password</h1>
        <p className="hh-auth-sub">
          Enter your account email to generate a password reset link.
        </p>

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
          <button type="submit" className="hh-auth-submit" disabled={loading}>
            {loading ? "Generating..." : "Send reset link"}
          </button>
        </form>

        {resetToken && (
          <div className="hh-demo-box" style={{ flexDirection: "column", alignItems: "flex-start" }}>
            <span>
              <strong>Dev mode reset link ready:</strong> Since no email server
              is configured, click below to set a new password.
            </span>
            <Link to={`/reset-password/${resetToken}`} className="hh-demo-btn">
              Reset password now
            </Link>
          </div>
        )}

        <p className="hh-auth-foot">
          Remembered it? <Link to="/login">Back to log in</Link>
        </p>
      </div>
    </main>
  );
};

export default ForgotPassword;
