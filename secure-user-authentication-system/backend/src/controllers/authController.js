import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000
};

function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ message: "Please fill in all fields." });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must contain at least 8 characters." });

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ message: "An account with this email already exists." });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
    const token = createToken(user);
    res.cookie("token", token, cookieOptions);
    return res.status(201).json({ message: "Account created successfully.", user: safeUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email already registered." });
    return res.status(500).json({ message: "Could not create account." });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    const valid = user && await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid email or password." });

    res.cookie("token", createToken(user), cookieOptions);
    return res.json({ message: "Login successful.", user: safeUser(user) });
  } catch {
    return res.status(500).json({ message: "Login failed." });
  }
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "Account not found." });
  return res.json({ user: safeUser(user) });
}

export function logout(req, res) {
  res.clearCookie("token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
  return res.json({ message: "Logged out successfully." });
}

export async function forgotPassword(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return res.status(400).json({ message: "Please enter your email." });

    // Keep the response generic to avoid revealing whether an account exists.
    const user = await User.findOne({ email }).select("+resetOtpHash +resetOtpExpires");
    if (user) {
      if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return res.status(503).json({ message: "Email delivery is not configured yet. Ask the project administrator to configure SMTP." });
      }
      const otp = crypto.randomInt(100000, 1000000).toString();
      user.resetOtpHash = crypto.createHash("sha256").update(otp).digest("hex");
      user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: user.email,
        subject: "Your password reset code",
        text: `Your password reset code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`
      });
    }
    return res.json({ message: "If the account exists, a reset code will be sent to its email address." });
  } catch {
    return res.status(500).json({ message: "Could not process the request. Please try again." });
  }
}

export async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "Email, OTP and new password are required." });
    if (newPassword.length < 8)
      return res.status(400).json({ message: "New password must contain at least 8 characters." });

    const user = await User.findOne({ email: email.trim().toLowerCase() })
      .select("+resetOtpHash +resetOtpExpires");
    const suppliedHash = crypto.createHash("sha256").update(String(otp)).digest("hex");
    if (!user || !user.resetOtpHash || !user.resetOtpExpires ||
        user.resetOtpExpires < new Date() ||
        !crypto.timingSafeEqual(Buffer.from(user.resetOtpHash, "hex"), Buffer.from(suppliedHash, "hex"))) {
      return res.status(400).json({ message: "Invalid or expired reset code." });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetOtpHash = undefined;
    user.resetOtpExpires = undefined;
    await user.save();
    return res.json({ message: "Password reset successful. Please log in." });
  } catch {
    return res.status(500).json({ message: "Could not reset password." });
  }
}
