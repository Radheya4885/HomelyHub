import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { resetPassword } from "../../store/User/user-action";

const ResetPassword = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      setLoading(true);
      await dispatch(resetPassword(token, { password, passwordConfirm }));
      toast.success("Password updated! You are now logged in.");
      navigate("/stays");
    } catch (error) {
      toast.error(error.message || "Reset token is invalid or expired");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="hh-auth-page">
      <div className="hh-auth-card">
        <h1>Reset password</h1>
        <p className="hh-auth-sub">Choose a new password for your account.</p>

        <form onSubmit={handleSubmit} className="hh-auth-form">
          <label>
            New password
            <input
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              required
              placeholder="Re-enter password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </label>
          <button type="submit" className="hh-auth-submit" disabled={loading}>
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>

        <p className="hh-auth-foot">
          <Link to="/login">Back to log in</Link>
        </p>
      </div>
    </main>
  );
};

export default ResetPassword;
