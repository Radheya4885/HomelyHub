import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import ProgressSteps from "../ProgressSteps";
import { updatePassword, updateUser } from "../../store/User/user-action";

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading, isAuthenticated } = useSelector((state) => state.user);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [passwordCurrent, setPasswordCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhoneNumber(user.phoneNumber || "");
    }
  }, [user]);

  if (!isAuthenticated) {
    return (
      <main className="hh-page hh-empty">
        <span className="material-symbols-outlined">lock</span>
        <h3>Please log in</h3>
        <p>Sign in to view and edit your profile.</p>
        <Link to="/login" className="hh-btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateUser({ name, phoneNumber }));
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.message || "Update failed");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      setPwSaving(true);
      await dispatch(
        updatePassword({ passwordCurrent, password, passwordConfirm })
      );
      setPasswordCurrent("");
      setPassword("");
      setPasswordConfirm("");
      toast.success("Password updated successfully");
    } catch (error) {
      toast.error(error.message || "Could not update password");
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <main className="hh-page">
      <ProgressSteps />
      <div className="hh-profile-card">
        <div className="hh-profile-header">
          {user?.avatar?.url ? (
            <img
              src={user.avatar.url}
              alt={user.name}
              className="hh-profile-avatar"
            />
          ) : (
            <div className="hh-profile-avatar placeholder">
              {(user?.name || "U")[0].toUpperCase()}
            </div>
          )}
          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="hh-auth-form">
          <label>
            Full name
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email address
            <input type="email" value={user?.email || ""} disabled />
          </label>
          <label>
            Phone number
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </label>
          <button type="submit" className="hh-auth-submit" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>

      <div className="hh-profile-card" style={{ marginTop: 22 }}>
        <h3 style={{ marginBottom: 14, fontSize: 18 }}>Change password</h3>
        <form onSubmit={handlePasswordChange} className="hh-auth-form">
          <label>
            Current password
            <input
              type="password"
              required
              value={passwordCurrent}
              onChange={(e) => setPasswordCurrent(e.target.value)}
            />
          </label>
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
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </label>
          <button type="submit" className="hh-auth-submit" disabled={pwSaving}>
            {pwSaving ? "Updating password..." : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default Profile;
