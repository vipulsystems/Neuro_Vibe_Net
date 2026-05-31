import React, { useState } from "react";
import { loginUser } from "../services/api";
import { useNavigate } from "react-router-dom";
import "../styles/pages/login.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

const handleSubmit = async () => {
  try {
    const data = await loginUser(form);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    navigate("/dashboard");
  } catch (error) {
    console.error(error);
    alert("Invalid login details");
  }
};

  return (
    <div className="neuro-bg">
      <canvas id="particles"></canvas>

      <div className="login-holo-container">
        <div className="logo-reveal">NeuroVibeNet</div>
        <p className="tagline">Mind • Metrics • Mastery</p>

        {/* Email */}
        <div className="input-field">
          <input
            type="email"
            required
            placeholder=" "
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <label>Email</label>
        </div>

        {/* Password */}
        <div className="input-field">
          <input
            type="password"
            required
            placeholder=" "
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <label>Password</label>
        </div>

        <button className="neon-btn" onClick={handleSubmit}>
          <span>LOGIN</span>
        </button>

        <p className="register-text">
          New here?{" "}
          <span onClick={() => navigate("/register")}>Create Account</span>
        </p>
      </div>
    </div>
  );
}
