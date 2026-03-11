require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(cookieParser());

const loginSessions = {};
const sessions = {};

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  if (password !== process.env.VALID_PASSWORD) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const loginSessionId = crypto.randomBytes(16).toString("hex");
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  loginSessions[loginSessionId] = { email, otp };

  console.log(`[OTP] Session generated: ${otp}`);

  res.json({ loginSessionId });
});

app.post("/auth/verify-otp", (req, res) => {
  const { loginSessionId, otp } = req.body;

  if (!loginSessionId || !otp) {
    return res.status(400).json({ error: "loginSessionId and otp required" });
  }

  const loginSession = loginSessions[loginSessionId];

  if (!loginSession) {
    return res.status(401).json({ error: "Invalid session" });
  }

  if (loginSession.otp !== otp.toString()) {
    return res.status(401).json({ error: "Invalid OTP" });
  }

  const sessionToken = crypto.randomBytes(32).toString("hex");
  sessions[sessionToken] = { email: loginSession.email };

  delete loginSessions[loginSessionId];

  res.cookie("session_token", sessionToken, {
    httpOnly: true,
    maxAge: 15 * 60 * 1000,
  });

  res.json({ message: "OTP verified" });
});

app.post("/auth/token", (req, res) => {
  const sessionToken = req.cookies.session_token;

  if (!sessionToken) {
    return res.status(401).json({ error: "No session cookie found" });
  }

  const session = sessions[sessionToken];

  if (!session) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  const accessToken = jwt.sign(
    { email: session.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  res.json({ access_token: accessToken });
});

app.get("/protected", (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization header missing or malformed" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({
      message: "Access granted",
      user: decoded.email,
      success_flag: process.env.SUCCESS_FLAG,
    });
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
