import { useState } from "react";
import axios from "axios";
import '../styles/auth.css';

function Login({ onLogin, onSwitchToSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      email,
      password,
    });

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("role", res.data.user.role);
    localStorage.setItem("userId", res.data.user.id);
    localStorage.setItem("username", res.data.user.username);

    onLogin();
  } catch (err) {
    setMsg("Invalid credentials");
    setIsError(true);
  }
};

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2>Login</h2>

        {msg && <div className={isError ? "error-message" : "success-message"}>{msg}</div>}

        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Enter your email" 
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Enter your password" 
            required
          />
        </div>

        <button className="auth-btn" type="submit">Login</button>

        <div className="auth-message">
          Don't have an account?
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitchToSignup(); }}>
            Signup here
          </a>
        </div>
      </form>
    </div>
  );
}

export default Login;
