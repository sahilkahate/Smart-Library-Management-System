import express from "express";
import Book from "../models/Book.js";
import User from "../models/User.js";
import BorrowHistory from "../models/BorrowHistory.js";


const router = express.Router();

/* ========== ADMIN ROUTES (FIRST) ========== */
/* ---------- ADMIN: GET ALL ACTIVE BORROWS (ALL USERS) ---------- */
router.get("/admin/active-borrows", async (req, res) => {
  try {
    const activeBorrows = await BorrowHistory.find({ status: "borrowed" })
      .populate("user", "username email")
      .populate("book", "title author image")
      .sort({ borrowDate: -1 });

    console.log("Active borrows count:", activeBorrows.length);
    res.json(activeBorrows);
  } catch (error) {
    console.error("Error fetching active borrows:", error);
    res.status(500).json({ error: error.message });
  }
});


/* ---------- ADMIN: GET ALL USERS WITH STATS ---------- */
router.get("/admin/users-stats", async (req, res) => {
  try {
    const users = await User.find({}, "username email");
    
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const borrowed = await BorrowHistory.countDocuments({
          user: user._id,
          status: "borrowed"
        });
        const total = await BorrowHistory.countDocuments({
          user: user._id
        });

        return {
          _id: user._id,
          username: user.username,
          email: user.email,
          currentlyBorrowed: borrowed,
          totalBorrows: total
        };
      })
    );

    res.json(usersWithStats);
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ error: error.message });
  }
});


/* ---------- ADMIN: GET BOOK STATISTICS ---------- */
router.get("/admin/book-stats", async (req, res) => {
  try {
    const books = await Book.find({});

    const booksWithStats = await Promise.all(
      books.map(async (book) => {
        const borrowCount = await BorrowHistory.countDocuments({
          book: book._id
        });
        const activeBorrows = await BorrowHistory.find({
          book: book._id,
          status: "borrowed"
        }).populate("user", "username");

        return {
          _id: book._id,
          title: book.title,
          author: book.author,
          totalCopies: book.totalCopies,
          availableCopies: book.availableCopies,
          borrowedCount: borrowCount,
          currentlyBorrowedBy: activeBorrows.map(b => ({
            user: b.user.username,
            borrowDate: b.borrowDate
          }))
        };
      })
    );

    res.json(booksWithStats);
  } catch (error) {
    console.error("Error fetching book stats:", error);
    res.status(500).json({ error: error.message });
  }
});


/* ========== USER HISTORY & BORROWED ROUTES (SECOND) ========== */
/* ---------- GET USER'S BORROW HISTORY (QUERY PARAM VERSION) ---------- */
router.get("/history", async (req, res) => {
  try {
    const userId = req.query.userId;
    console.log("Fetching history for userId:", userId);

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const history = await BorrowHistory.find({ user: userId })
      .populate("book", "title author image")
      .populate("user", "username email")
      .sort({ borrowDate: -1 });

    console.log("History records found:", history.length);
    res.json(history);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- GET ACTIVE BORROWED BOOKS (QUERY PARAM VERSION) ---------- */
router.get("/borrowed", async (req, res) => {
  try {
    const userId = req.query.userId;
    console.log("Fetching active books for userId:", userId);

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const active = await BorrowHistory.find({ 
      user: userId, 
      status: "borrowed" 
    })
      .populate("book", "title author image category totalCopies availableCopies")
      .sort({ borrowDate: -1 });

    console.log("Active books found:", active.length);
    res.json(active);
  } catch (error) {
    console.error("Error fetching active books:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- GET USER'S BORROW HISTORY (PATH PARAM VERSION) ---------- */
router.get("/history/:userId", async (req, res) => {
  try {
    // Support both path params and query params
    const userId = req.params.userId || req.query.userId;
    console.log("Fetching history for userId:", userId);

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const history = await BorrowHistory.find({ user: userId })
      .populate("book", "title author image")
      .populate("user", "username email")
      .sort({ borrowDate: -1 });

    console.log("History records found:", history.length);
    res.json(history);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ error: error.message });
  }
});


/* ---------- GET ACTIVE BORROWED BOOKS (ONLY CURRENT) ---------- */
router.get("/borrowed/:userId", async (req, res) => {
  try {
    // Support both path params and query params
    const userId = req.params.userId || req.query.userId;
    console.log("Fetching active books for userId:", userId);

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const active = await BorrowHistory.find({ 
      user: userId, 
      status: "borrowed" 
    })
      .populate("book", "title author image category totalCopies availableCopies")
      .sort({ borrowDate: -1 });

    console.log("Active books found:", active.length);
    res.json(active);
  } catch (error) {
    console.error("Error fetching active books:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------- ADD BOOK ---------- */
router.post("/add", async (req, res) => {
  try {
    const { title, author, category, totalCopies, image } = req.body;

    const newBook = new Book({
      title,
      author,
      category,
      image,
      totalCopies: Number(totalCopies),
      availableCopies: Number(totalCopies),
      borrowedBy: []
    });

    await newBook.save();
    res.json({ message: "Book added successfully", book: newBook });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ---------- BORROW BOOK ---------- */
router.put("/:id/borrow", async (req, res) => {
  try {
    const { userId } = req.body;

    const book = await Book.findById(req.params.id);
    const user = await User.findById(userId);

    if (!book || !user)
      return res.status(404).json({ message: "Book or User not found" });

    if (book.availableCopies <= 0)
      return res.status(400).json({ message: "No copies available" });

    if (book.borrowedBy.includes(userId))
      return res.status(400).json({ message: "You already borrowed this book" });

    // update book
    book.availableCopies -= 1;
    book.borrowedBy.push(userId);
    await book.save();

    // ⭐ add history record
    await BorrowHistory.create({
      user: userId,
      book: book._id,
      status: "borrowed"
    });

    res.json(book);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ---------- RETURN BOOK ---------- */
router.put("/:id/return", async (req, res) => {
  try {
    const { userId } = req.body;

    const book = await Book.findById(req.params.id);
    const user = await User.findById(userId);

    if (!book || !user)
      return res.status(404).json({ message: "Book or User not found" });

    if (!book.borrowedBy.includes(userId))
      return res.status(400).json({ message: "You did not borrow this book" });

    // update book
    book.borrowedBy = book.borrowedBy.filter(
      id => id.toString() !== userId
    );

    if (book.availableCopies < book.totalCopies)
      book.availableCopies += 1;

    await book.save();

    // ⭐ Calculate fine if overdue
    const borrowRecord = await BorrowHistory.findOne(
      { user: userId, book: book._id, status: "borrowed" }
    );

    let fine = 0;
    let isOverdue = false;

    if (borrowRecord) {
      const today = new Date();
      const dueDate = new Date(borrowRecord.dueDate);

      if (today > dueDate) {
        isOverdue = true;
        const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
        fine = daysOverdue * 10; // ₹10 per day fine
      }

      // Update history record with fine
      await BorrowHistory.findByIdAndUpdate(
        borrowRecord._id,
        {
          status: "returned",
          returnDate: new Date(),
          fine: fine,
          isOverdue: isOverdue
        }
      );
    }

    res.json({
      book,
      fine,
      isOverdue,
      message: isOverdue ? `Fine: ₹${fine} (${Math.floor(fine / 10)} days overdue)` : "Book returned successfully!"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ---------- GET ALL BOOKS ---------- */
router.get("/", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ---------- UPDATE BOOK ---------- */
router.put("/:id", async (req, res) => {
  try {
    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/* ---------- DELETE BOOK ---------- */
router.delete("/:id", async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


export default router;
