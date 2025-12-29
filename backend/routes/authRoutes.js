import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import BorrowHistory from "../models/BorrowHistory.js";

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      email,
      password: hashedPassword,
      role: role || "user",
      borrowedBooks: []
    });

    await user.save();
    res.json({ message: "User created successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Wrong password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secret_key",
      { expiresIn: "7d" }
    );

res.json({
  message: "Login successful",
  token,
  user: {
    id: user._id,
    role: user.role,
    email: user.email,
    username: user.username
  }
});

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ⭐ GET USER + borrowedBooks
router.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("borrowedBooks");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;


router.get("/history/:userId", async (req, res) => {
  try {
    const history = await BorrowHistory
      .find({ user: req.params.userId })
      .populate("book", "title author image")
      .sort({ borrowDate: -1 });

    res.json(history);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});