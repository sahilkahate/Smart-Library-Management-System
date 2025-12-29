import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "../styles/myBorrowedBooks.css";

function MyBorrowedBooks() {
  const [activeTab, setActiveTab] = useState("active");
  const [books, setBooks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returningBookId, setReturningBookId] = useState(null); // Track which book is being returned

  const userId = localStorage.getItem("userId");
  const isMountedRef = useRef(true);
  const lastFetchRef = useRef(0);

  useEffect(() => {
    // Mark component as mounted
    isMountedRef.current = true;
    fetchBorrowedBooks();

    // Cleanup on unmount
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchBorrowedBooks = async () => {
    const now = Date.now();
    if (now - lastFetchRef.current < 500) return;
    lastFetchRef.current = now;

    try {
      setLoading(true);

      if (!userId || userId.trim() === "") {
        console.error("❌ No userId found!");
        setBooks([]);
        setHistory([]);
        setLoading(false);
        return;
      }

      // Use query parameters for GET requests instead of path params
      const [activeRes, historyRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/books/borrowed?userId=${encodeURIComponent(userId)}`),
        axios.get(`http://localhost:5000/api/books/history?userId=${encodeURIComponent(userId)}`)
      ]);

      console.log("✅ Borrowed books received:", activeRes.data?.length || 0);
      console.log("✅ History books received:", historyRes.data?.length || 0);

      if (isMountedRef.current) {
        setBooks(Array.isArray(activeRes.data) ? activeRes.data : []);
        setHistory(Array.isArray(historyRes.data) ? historyRes.data : []);
      }
    } catch (error) {
      console.error("❌ Error fetching books:", error?.message);
      if (isMountedRef.current) {
        setBooks([]);
        setHistory([]);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const refreshBooks = async () => {
    // Prevent multiple simultaneous calls
    const now = Date.now();
    if (now - lastFetchRef.current < 300) return;
    lastFetchRef.current = now;

    try {
      if (!userId || userId.trim() === "") {
        console.warn("⚠️ No userId available for refresh");
        return;
      }

      const [activeRes, historyRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/books/borrowed?userId=${encodeURIComponent(userId)}`),
        axios.get(`http://localhost:5000/api/books/history?userId=${encodeURIComponent(userId)}`)
      ]);

      if (isMountedRef.current) {
        setBooks(activeRes.data || []);
        setHistory(historyRes.data || []);
      }
    } catch (error) {
      console.error("⚠️ Error refreshing books:", error?.message);
      // Don't throw - just log the error to prevent UI crash
      if (isMountedRef.current) {
        // Keep existing data if refresh fails
        console.warn("Keeping existing data after refresh error");
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const handleReturn = async (bookId) => {
    // Prevent multiple clicks for this book
    if (returningBookId === bookId) return;
    
    setReturningBookId(bookId);

    try {
      if (!userId) {
        alert("❌ User ID not found. Please login again.");
        setReturningBookId(null);
        return;
      }

      const response = await axios.put(
        `http://localhost:5000/api/books/${bookId}/return`,
        { userId }
      );

      // Show success message
      if (response.data?.fine > 0) {
        alert(`⚠️ Fine: ₹${response.data.fine}\n${response.data.message}`);
      } else {
        alert("✅ Book returned successfully!");
      }

      // Refresh data WITHOUT changing loading state
      await refreshBooks();
    } catch (error) {
      console.error("Return error:", error?.message);
      const errorMsg = 
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        "Failed to return book. Please try again.";
      alert("❌ Error returning book: " + errorMsg);
      
      // Try to refresh anyway to update UI state
      try {
        await refreshBooks();
      } catch (refreshError) {
        console.error("Failed to refresh after return error:", refreshError?.message);
      }
    } finally {
      setReturningBookId(null);
    }
  };

  if (loading) {
    return <div className="loading">Loading your books...</div>;
  }

  return (
    <div className="borrowed-container">
      <h2>📚 My Books</h2>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "active" ? "active" : ""}`}
          onClick={() => setActiveTab("active")}
        >
          📖 Currently Borrowed ({books.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          📋 History ({history.length})
        </button>
      </div>

      {/* ACTIVE BORROWED BOOKS */}
      {activeTab === "active" && (
        <div className="books-section">
          {books.length === 0 ? (
            <div className="no-books">
              <p>📭 You haven't borrowed any books yet</p>
            </div>
          ) : (
            <div className="books-grid">
              {books.map((item) => {
                // Skip if book data is missing
                if (!item || !item.book) {
                  return null;
                }
                return (
                <div key={item._id} className="book-card">
                  <img
                    src={item.book.image}
                    alt={item.book.title}
                    className="book-cover"
                  />
                  <div className="book-info">
                    <h4>{item.book.title}</h4>
                    <p className="author">by {item.book.author}</p>
                    <p className="category">{item.book.category}</p>

                    <div className="date-info">
                      <small>📅 Borrowed: {formatDate(item.borrowDate)}</small>
                    </div>

                    <div className="due-date-info">
                      <small>
                        📌 Due: {formatDate(item.dueDate)}
                        {new Date() > new Date(item.dueDate) && (
                          <span className="overdue-tag"> ⚠️ OVERDUE</span>
                        )}
                      </small>
                    </div>

                    <button
                      className="return-btn"
                      onClick={() => handleReturn(item.book._id)}
                      disabled={returningBookId === item.book._id}
                      style={{ opacity: returningBookId === item.book._id ? 0.6 : 1, cursor: returningBookId === item.book._id ? "not-allowed" : "pointer" }}
                    >
                      {returningBookId === item.book._id ? "⏳ Returning..." : "↩️ Return Book"}
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === "history" && (
        <div className="history-section">
          {history.length === 0 ? (
            <div className="no-books">
              <p>📭 No borrow history yet</p>
            </div>
          ) : (
            <div className="history-table">
              <table>
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Author</th>
                    <th>Borrowed Date</th>
                    <th>Due Date</th>
                    <th>Returned Date</th>
                    <th>Status</th>
                    <th>Fine</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => {
                    // Skip if book data is missing
                    if (!item || !item.book) {
                      return null;
                    }
                    return (
                    <tr key={item._id} className={item.isOverdue ? "overdue-row" : ""}>
                      <td className="book-title">{item.book.title}</td>
                      <td>{item.book.author}</td>
                      <td>{formatDate(item.borrowDate)}</td>
                      <td>{formatDate(item.dueDate)}</td>
                      <td>
                        {item.returnDate
                          ? formatDate(item.returnDate)
                          : "---"}
                      </td>
                      <td>
                        <span
                          className={`status ${item.status}`}
                        >
                          {item.status === "borrowed" ? "🔴 Borrowed" : "✅ Returned"}
                        </span>
                      </td>
                      <td className={item.fine > 0 ? "fine-amount" : ""}>
                        {item.fine > 0 ? `₹${item.fine}` : "---"}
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
    </div>
  );
}

export default MyBorrowedBooks;
