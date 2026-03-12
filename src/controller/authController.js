import { upsertStreamUser } from "../config/stream.js";
import User from "../model/User.js";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  try {
    let { email, password, fullname } = req.body;

    // ⭐ SAME logic as login
    email = email.toLowerCase().trim();

    if (!email || !password || !fullname) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await User.create({ email, password, fullname });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );

    res.cookie("jwt", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: false,
    });

    res.status(201).json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};



export const login = async (req, res) => {
  try {
    let { email, password } = req.body;

    // 🔥 VERY IMPORTANT
    email = email.toLowerCase().trim();

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );

    res.cookie("jwt", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: false,
    });

    res.status(200).json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};


export const logout = (req, res) => {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Logout failed" });
  }
};



export async function onboarding(req, res) {
  try {
    const userId = req.user._id;

    const { fullname, bio, nativelanguage, learninglanguage, location } =
      req.body;
    if (
      !fullname ||
      !bio ||
      !nativelanguage ||
      !learninglanguage ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required for onboarding",
        missingFields: [
          !fullname && "fullname",
          !bio && "bio",
          !nativelanguage && "nativelanguage",
          !learninglanguage && "learninglanguage",
          !location && "location",
        ].filter(Boolean),
      });
    }
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...req.body,
        isOnboarded: true,
      },
      { new: true },
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({
      success: true,
      message: "Onboarding completed successfully",
      user: updatedUser,
    });

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullname,
        image: updatedUser.profilePic || "",
      });
      console.log(
        `Stream user updated after onboarding for ${updatedUser.fullname}`,
      );
    } catch (Streamerror) {
      console.log(
        "Error updating Stream user during onboarding:",
        Streamerror.message,
      );
    }
  } catch (error) {
    console.error("Onboarding Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
}
