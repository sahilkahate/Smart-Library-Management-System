import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: String,
  author: String,
  category: String,

  image: {                 // ⭐ Cover Image URL
    type: String,
    default: "https://via.placeholder.com/100x120?text=No+Image"
  },

  totalCopies: {
    type: Number,
    required: true
  },

  availableCopies: {
    type: Number,
    required: true
  },

  // ⭐ Track which users borrowed
  borrowedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ]
});

const Book = mongoose.model("Book", bookSchema);
export default Book;
