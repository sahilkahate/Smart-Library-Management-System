import { useState } from "react";
import axios from "axios";

function AddBook() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [totalCopies, setTotalCopies] = useState(1);
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://localhost:5000/api/books/add", {
        title,
        author,
        category,
        totalCopies,
        availableCopies: totalCopies,
        image: image.trim() || ""
      });

      setMessage("Book added successfully!");

      // reset
      setTitle("");
      setAuthor("");
      setCategory("");
      setTotalCopies(1);
      setImage("");

    } catch (err) {
      setMessage("Error adding book");
      console.log(err);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Add Book</h2>

      <form onSubmit={handleSubmit}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Book Title" /><br/>
        <input value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author" /><br/>
        <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" /><br/>

        <input
          type="number"
          min="1"
          value={totalCopies}
          onChange={e => setTotalCopies(e.target.value)}
          placeholder="Total Copies"
        /><br/>

        {/* ⭐ IMAGE URL */}
        <input
          value={image}
          onChange={e => setImage(e.target.value)}
          placeholder="Image URL"
        /><br/>

        {/* ⭐ Preview */}
        {image && image.trim() !== "" && (
          <img
            src={image}
            alt="Preview"
            style={{ width: 100, height: 120, marginTop: 8, borderRadius: 6 }}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/100x120?text=Invalid+Image";
            }}
          />
        )}
        <br/>

        <button type="submit">Add Book</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default AddBook;
