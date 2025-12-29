import { useEffect, useState } from "react";
import axios from "axios";
import EditBook from "./EditBook";
import "../styles/bookList.css";
import { IoLibrarySharp } from "react-icons/io5";


function BooksList() {
  const [books, setBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [search, setSearch] = useState("");

  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/books")
      .then(res => setBooks(res.data))
      .catch(err => console.log(err));
  }, []);

  const filteredBooks = books.filter(book => {
    // Handle undefined properties safely
    const title = book.title ? book.title.toLowerCase() : "";
    const author = book.author ? book.author.toLowerCase() : "";
    const category = book.category ? book.category.toLowerCase() : "";
    const searchTerm = search.toLowerCase();
    
    return (
      title.includes(searchTerm) ||
      author.includes(searchTerm) ||
      category.includes(searchTerm)
    );
  });

  const handleBorrow = async (id) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/books/${id}/borrow`,
        { userId }
      );
      setBooks(books.map(b => (b._id === id ? res.data.book || res.data : b)));
    } catch (err) {
      console.log(err);
    }
  };

  const handleReturn = async (id) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/books/${id}/return`,
        { userId }
      );
      setBooks(books.map(b => (b._id === id ? res.data.book || res.data : b)));
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/books/${id}`);
    setBooks(books.filter(b => b._id !== id));
  };

  const handleEdit = (book) => setEditingBook(book);

  return (
    <div className="books-container">
      <h2> <IoLibrarySharp /> Available Books</h2>

      <div className="search-section">
        <input
          type="text"
          placeholder="🔍 Search by title, author, or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-box"
        />
        <span className="book-count">{filteredBooks.length} books found</span>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="no-books-found">
          <p>📭 No books found. Try a different search!</p>
        </div>
      ) : (
        <div className="books-grid">
          {filteredBooks && filteredBooks.length > 0 && filteredBooks.map((book, index) => {
            // Ensure book has valid _id
            if (!book || !book._id) {
              console.warn("Book without valid _id:", book);
              return null;
            }
            return (
            <div key={book._id} className="book-card">
              {/* BOOK IMAGE */}
              <div className="book-image-wrapper">
                <img
                  src={
                    book.image && book.image.trim() !== ""
                      ? book.image
                      : "https://via.placeholder.com/150x200?text=No+Image"
                  }
                  alt={book.title}
                  className="book-cover"
                />
                {/* STATUS BADGE */}
                <div className={`status-badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                  {book.availableCopies > 0 ? '✅ Available' : '❌ Out of Stock'}
                </div>
              </div>

              {/* BOOK INFO */}
              <div className="book-info">
                <h4>{book.title}</h4>
                <p className="author">by {book.author}</p>
                <p className="category">{book.category}</p>

                <div className="quantity-info">
                  📦 {book.availableCopies}/{book.totalCopies} Available
                </div>

                {/* ACTION BUTTONS */}
                <div className="button-group">
                  {role === "admin" && (
                    <>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(book)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Are you sure you want to delete this book?"
                            )
                          ) {
                            handleDelete(book._id);
                          }
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </>
                  )}

                  {role === "user" && book.availableCopies > 0 && !book.borrowedBy?.includes(userId) && (
                    <button
                      className="borrow-btn"
                      onClick={() => handleBorrow(book._id)}
                    >
                      📖 Borrow Now
                    </button>
                  )}

                  {role === "user" && book.borrowedBy?.includes(userId) && (
                    <button
                      className="borrow-btn"
                      onClick={() => handleReturn(book._id)}
                    >
                      ↩️ Return Book
                    </button>
                  )}

                  {role === "user" && book.availableCopies === 0 && !book.borrowedBy?.includes(userId) && (
                    <button className="borrow-btn" disabled>
                      ❌ Not Available
                    </button>
                  )}
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {editingBook && (
        <EditBook
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onUpdate={updated =>
            setBooks(
              books.map(b =>
                b._id === updated._id ? updated : b
              )
            )
          }
        />
      )}
    </div>
  );
}

export default BooksList;
