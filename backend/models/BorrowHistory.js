import mongoose from "mongoose";

const historySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },

  borrowDate: {
    type: Date,
    default: Date.now
  },

  dueDate: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days default
  },

  returnDate: {
    type: Date,
    default: null
  },

  status: {
    type: String,
    enum: ["borrowed", "returned"],
    default: "borrowed"
  },

  fine: {
    type: Number,
    default: 0
  },

  isOverdue: {
    type: Boolean,
    default: false
  }
});

const BorrowHistory = mongoose.model("BorrowHistory", historySchema);
export default BorrowHistory;
