import { useState } from "react";
import axios from "axios";
import "../styles/editBook.css";

function EditBook({ book, onClose, onUpdate }) {
  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author);
  const [category, setCategory] = useState(book.category);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.put(
        `http://localhost:5000/api/books/${book._id}`,
        { title, author, category }
      );

      onUpdate(res.data);
      onClose();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="edit-container">
      <h3>Edit Book</h3>

      <form onSubmit={handleSubmit}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        /><br/>

        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        /><br/>

        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        /><br/>

        <button type="submit">Save</button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditBook;
