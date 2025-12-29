import { useState } from "react";
import axios from "axios";
import '../styles/auth.css';

function Signup({ onSwitchToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:5000/api/auth/signup", {
        username,
        email,
        password,
        role: "user"
      });

      setMsg("Signup successful! Go to login.");
      setIsError(false);

    } catch (err) {
      setMsg("Signup failed: " + err.response?.data?.message);
      setIsError(true);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSignup}>
        <h2>Signup</h2>

        {msg && <div className={isError ? "error-message" : "success-message"}>{msg}</div>}

        <div className="form-group">
          <label>Username</label>
          <input 
            type="text" 
            placeholder="Choose a username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            placeholder="Enter your email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            placeholder="Create a password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
          />
        </div>

        <button className="auth-btn" type="submit">Signup</button>

        <div className="auth-message">
          Already have an account?
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitchToLogin(); }}>
            Login here
          </a>
        </div>
      </form>
    </div>
  );
}

export default Signup;
