import { useState, useEffect } from "react";
import axios from "axios";
import EditBook from "./EditBook";
import "../styles/adminDashboard.css";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("active-borrows");
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [usersStats, setUsersStats] = useState([]);
  const [booksStats, setBooksStats] = useState([]);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      // Fetch active borrows
      const borrowRes = await axios.get(
        `http://localhost:5000/api/books/admin/active-borrows`
      );
      setActiveBorrows(borrowRes.data);

      // Fetch user stats
      const userRes = await axios.get(
        `http://localhost:5000/api/books/admin/users-stats`
      );
      setUsersStats(userRes.data);

      // Fetch book stats
      const bookRes = await axios.get(
        `http://localhost:5000/api/books/admin/book-stats`
      );
      setBooksStats(bookRes.data);

      // Fetch available books
      const availRes = await axios.get(
        `http://localhost:5000/api/books`
      );
      setAvailableBooks(availRes.data);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      alert("Error loading admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (book) => setEditingBook(book);

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/books/${id}`);
    setAvailableBooks(availableBooks.filter(b => b._id !== id));
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return <div className="loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="admin-container">
      <h2>👨‍💼 Admin Dashboard</h2>

      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === "active-borrows" ? "active" : ""}`}
          onClick={() => setActiveTab("active-borrows")}
        >
          📖 Active Borrows ({activeBorrows.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          👥 Users ({usersStats.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "books" ? "active" : ""}`}
          onClick={() => setActiveTab("books")}
        >
          📚 Books ({booksStats.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "available-books" ? "active" : ""}`}
          onClick={() => setActiveTab("available-books")}
        >
          📕 Available Books ({availableBooks.length})
        </button>
      </div>

      {/* ACTIVE BORROWS TAB */}
      {activeTab === "active-borrows" && (
        <div className="admin-section">
          {activeBorrows.length === 0 ? (
            <div className="no-data">
              <p>✨ No active borrows!</p>
            </div>
          ) : (
            <div className="borrows-table">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Book</th>
                    <th>Author</th>
                    <th>Borrow Date</th>
                    <th>Days Since</th>
                  </tr>
                </thead>
                <tbody>
                  {activeBorrows.map((borrow) => {
                    const daysSince = Math.floor(
                      (new Date() - new Date(borrow.borrowDate)) / (1000 * 60 * 60 * 24)
                    );
                    // Skip if book or user is null
                    if (!borrow.book || !borrow.user) {
                      return null;
                    }
                    return (
                      <tr key={borrow._id} className={daysSince > 7 ? "overdue" : ""}>
                        <td className="user-name">{borrow.user.username}</td>
                        <td>{borrow.user.email}</td>
                        <td className="book-name">{borrow.book.title}</td>
                        <td>{borrow.book.author}</td>
                        <td>{formatDate(borrow.borrowDate)}</td>
                        <td className={daysSince > 7 ? "warn" : ""}>
                          {daysSince} days {daysSince > 7 ? "⚠️" : ""}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === "users" && (
        <div className="admin-section">
          {usersStats.length === 0 ? (
            <div className="no-data">
              <p>No users found</p>
            </div>
          ) : (
            <div className="users-grid">
              {usersStats.map((user) => (
                <div key={user._id} className="user-card">
                  <h4>👤 {user.username}</h4>
                  <p className="email">{user.email}</p>
                  <div className="stats">
                    <div className="stat">
                      <span className="stat-value">{user.currentlyBorrowed}</span>
                      <span className="stat-label">Currently Borrowed</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{user.totalBorrows}</span>
                      <span className="stat-label">Total Borrows</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BOOKS TAB */}
      {activeTab === "books" && (
        <div className="admin-section">
          {booksStats.length === 0 ? (
            <div className="no-data">
              <p>No books found</p>
            </div>
          ) : (
            <div className="books-stats-table">
              <table>
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Author</th>
                    <th>Total Copies</th>
                    <th>Available</th>
                    <th>Borrowed</th>
                    <th>Total Borrows</th>
                    <th>Currently With</th>
                  </tr>
                </thead>
                <tbody>
                  {booksStats.map((book) => (
                    <tr key={book._id}>
                      <td className="book-title">{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.totalCopies}</td>
                      <td className="available">{book.availableCopies}</td>
                      <td className="borrowed">
                        {book.totalCopies - book.availableCopies}
                      </td>
                      <td>{book.borrowCount}</td>
                      <td>
                        {book.currentlyBorrowedBy.length > 0 ? (
                          <div className="borrowed-by">
                            {book.currentlyBorrowedBy.map((b) => (
                              <span key={`${book._id}-${b.user}`} className="user-tag">
                                {b.user}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="none">---</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* AVAILABLE BOOKS TAB */}
      {activeTab === "available-books" && (
        <div className="admin-section">
          {availableBooks.length === 0 ? (
            <div className="no-data">
              <p>No books available</p>
            </div>
          ) : (
            <div className="books-grid">
              {availableBooks.map((book) => {
                if (!book || !book._id) return null;
                return (
                  <div key={book._id} className="book-card">
                    <div className="book-image-wrapper">
                      <img
                        src={book.image || "https://via.placeholder.com/250x350?text=No+Image"}
                        alt={book.title}
                      />
                      <span className={`status-badge ${book.availableCopies > 0 ? "available" : "unavailable"}`}>
                        {book.availableCopies > 0 ? "Available" : "Out of Stock"}
                      </span>
                    </div>
                    <div className="book-info">
                      <h4>{book.title}</h4>
                      <p className="author">by {book.author}</p>
                      <p className="category">{book.category}</p>
                      <p className="book-price">₹{book.price}</p>
                      <p className="quantity-info">
                        {book.availableCopies} / {book.totalCopies} Available
                      </p>
                      <div className="button-group">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(book)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => {
                            if (window.confirm("Delete this book?")) {
                              handleDelete(book._id);
                            }
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {editingBook && (
        <EditBook
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onUpdate={updated =>
            setAvailableBooks(
              availableBooks.map(b =>
                b._id === updated._id ? updated : b
              )
            )
          }
        />
      )}
    </div>
  );
}

export default AdminDashboard;