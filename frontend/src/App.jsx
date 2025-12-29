import { useState } from "react";
import { LuLibrary } from "react-icons/lu";
import BooksList from "./components/BookList";
import AddBooks from "./components/AddBook";
import MyBorrowedBooks from "./components/MyBorrowedBooks";
import AdminDashboard from "./components/AdminDashboard";
import Login from "./components/Login";
import Signup from "./components/Signup";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );
  const [isSignup, setIsSignup] = useState(false);
  const [currentPage, setCurrentPage] = useState("browse"); // browse, myBooks

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username") || "User";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    setIsLoggedIn(false);
    setCurrentPage("browse");
  };

  return (
    <div>
      {!isLoggedIn ? (
        isSignup ? (
          <Signup onSwitchToLogin={() => setIsSignup(false)} />
        ) : (
          <Login
            onLogin={() => setIsLoggedIn(true)}
            onSwitchToSignup={() => setIsSignup(true)}
          />
        )
      ) : (
        <>
          {/* NAVBAR */}
          <nav className="navbar">
            <div className="nav-brand"><LuLibrary className="nav-icon" /> BOOKHAVEN</div>
            <div className="nav-links">
              <button
                className={`nav-btn ${currentPage === "browse" ? "active" : ""}`}
                onClick={() => setCurrentPage("browse")}
              >
                Browse Books
              </button>
              {role === "user" && (
                <button
                  className={`nav-btn ${currentPage === "myBooks" ? "active" : ""}`}
                  onClick={() => setCurrentPage("myBooks")}
                >
                  My Books
                </button>
              )}
              {role === "admin" && (
                <button
                  className={`nav-btn ${currentPage === "admin" ? "active" : ""}`}
                  onClick={() => setCurrentPage("admin")}
                >
                  Admin Panel
                </button>
              )}
              <div className="nav-right">
                <span className="username">Welcome, {username}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          </nav>

          {/* MAIN CONTENT */}
          <div className="main-content">
          {role === "admin" && currentPage === "browse" && (
            <>
              <h2>Admin Dashboard - Add Books</h2>
              <AddBooks />
              <BooksList />
            </>
          )}

          {role === "user" && currentPage === "browse" && (
            <>
              <BooksList />
            </>
          )}

          {currentPage === "myBooks" && (
            <MyBorrowedBooks />
          )}

          {currentPage === "admin" && role === "admin" && (
            <AdminDashboard />
          )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;
