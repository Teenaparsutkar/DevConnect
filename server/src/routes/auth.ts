import { authenticateToken } from "../middleware/auth";
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // 1. Validate required fields
    if (!name || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    // 2. Validate password
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    // 3. Normalize input
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim().toLowerCase();
    const normalizedName = String(name).trim();

    if (!normalizedName || !normalizedUsername || !normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid details."
      });
    }

    // 4. Check whether account already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          { username: normalizedUsername }
        ]
      }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or username already exists."
      });
    }

    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 6. Save user in PostgreSQL
    const user = await prisma.user.create({
      data: {
        name: normalizedName,
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        createdAt: true
      }
    });

    // 7. Generate JWT
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is missing.");
    }

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: "7d" }
    );

    // 8. Store token in secure HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // 9. Send response
    return res.status(201).json({
      success: true,
      data: { user },
      message: "Registration successful!"
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: {
        email: String(email).trim().toLowerCase(),
      },
    });

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is missing.");
    }

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: "7d" }
    );

    // Store JWT in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
        },
      },
      message: "Login successful!",
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});

// Get currently logged-in user's details
router.get("/me", authenticateToken, async (_req, res) => {
  try {
    const userId = res.locals.userId;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        bio: true,
        avatar: true,
        location: true,
        github: true,
        portfolio: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
      message: "User details fetched successfully.",
    });
  } catch (error) {
    console.error("Fetch user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user details.",
    });
  }
});
// Logout user
router.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

router.put("/profile", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;

    const {
      name,
      username,
      bio,
      location,
      github,
      portfolio,
    } = req.body;

    if (!name?.trim() || !username?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and username are required.",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const existingUser = await prisma.user.findFirst({
      where: {
        username: normalizedUsername,
        NOT: { id: userId },
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name.trim(),
        username: normalizedUsername,
        bio: bio?.trim() || null,
        location: location?.trim() || null,
        github: github?.trim() || null,
        portfolio: portfolio?.trim() || null,
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        bio: true,
        avatar: true,
        location: true,
        github: true,
        portfolio: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: { user: updatedUser },
      message: "Profile updated successfully!",
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
});

export default router;
