import express from 'express';
import User from './userModel.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

const generateToken = (UserId) => {
  return jwt.sign({ id: UserId }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// ------------------- REGISTER -------------------
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body; // <-- added role

    if (!username || !email || !password || !role) {     // <-- check role
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate role
    if (!['doctor', 'patient', 'insurance'].includes(role)) {
      return res.status(400).json({ message: "Role must be doctor, patient, or insurance" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    if (username.length < 3) {
      return res.status(400).json({ message: "Username must be at least 3 characters long" });
    }

    // Check if user already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: "Username already in use" });
    }

    // Get random avatar
    const profileImage = `https://avatars.dicebear.com/api/avataaars/${Math.floor(
      Math.random() * 1000
    )}.svg`;

    const user = new User({
      username,
      email,
      password,
      profileImage,
      role // <-- Save role
    });

    await user.save();

    const token = generateToken(user._id);
    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role // <-- include role in response
      },
    });
  } catch (error) {
    console.log("Registration error:", error);
    res.status(500).json(error);
  }
});

// ------------------- LOGIN -------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide both email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role  
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
