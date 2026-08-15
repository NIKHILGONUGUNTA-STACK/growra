const express = require("express");  // cd app // npx expo start  // cd backend // npx run server.js
const cors = require("cors");
const { Pool } = require("pg");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 5000);

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "growra_db",
  password: process.env.DB_PASSWORD || "postgres",
  port: Number(process.env.DB_PORT || 5432),
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

if (!EMAIL_USER || !EMAIL_PASS) {
  console.warn("⚠️ Email env vars are missing. Set EMAIL_USER and EMAIL_PASS in your .env file.");
}

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1 AND password_hash = $2", [email, password]);
    if (result.rows.length > 0) {
      res.json({ success: true, user: result.rows[0] });
    } else {
      res.status(401).json({ error: "Invalid Email or Password" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});

// SIGNUP STEP 1: Send 6-Digit OTP
app.post("/api/auth/signup-init", async (req, res) => {
  const { email } = req.body;
  
  // GENERATE 6-DIGIT OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = new Date(Date.now() + 5 * 60000);

  try {
    const check = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (check.rows.length > 0) return res.status(400).json({ error: "Email already exists. Please Login." });

    await pool.query(
      "INSERT INTO otps (email, otp_code, expires_at) VALUES ($1, $2, $3) ON CONFLICT (email) DO UPDATE SET otp_code = $2, expires_at = $3",
      [email, otp, expiry]
    );

    await transporter.sendMail({
      from: `Growra App <${EMAIL_USER}>`,
      to: email,
      subject: "Growra Verification Code",
      text: `Your Growra OTP is: ${otp}`
    });

    console.log(`✅ Email sent to ${email}`);
    res.json({ success: true });

  } catch (err) {
    console.error("Nodemailer Error:", err); // Watch the terminal for this error
    res.status(500).json({ error: "Could not send email. Check Server Logs." });
  }
});

// SIGNUP STEP 2: Verify & Create
app.post("/api/auth/signup-complete", async (req, res) => {
  const { fullName, email, mobile, country, password, otp } = req.body;

  try {
    const otpCheck = await pool.query("SELECT * FROM otps WHERE email = $1 AND otp_code = $2 AND expires_at > NOW()", [email, otp]);
    if (otpCheck.rows.length === 0) return res.status(400).json({ error: "Invalid or Expired OTP" });

    // Create User
    const newUser = await pool.query(
      "INSERT INTO users (full_name, email, mobile, country, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [fullName, email, mobile, country, password]
    );

    // DELETE OTP
    await pool.query("DELETE FROM otps WHERE email = $1", [email]);
    
    // Return the new user immediately so we can auto-login
    res.json({ success: true, user: newUser.rows[0] });

  } catch (err) {
    console.error(err);
    if (err.code === '23505') { 
        if (err.detail.includes('mobile')) return res.status(400).json({ error: "Mobile number already taken." });
    }
    res.status(500).json({ error: "Registration Failed." });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


// --- NEW: GOOGLE AUTH ---
// --- GOOGLE AUTH ROUTE ---
// --- GOOGLE AUTH ROUTE ---
app.post("/api/auth/google", async (req, res) => {
  const { email, name, googleId, photo } = req.body;

  try {
    // 1. Check if user exists
    const userCheck = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (userCheck.rows.length > 0) {
      // USER EXISTS -> LOGIN THEM
      res.json({ success: true, user: userCheck.rows[0] });
    } else {
      // USER NEW -> SIGN THEM UP (Auto-generate random password)
      const randomPass = Math.random().toString(36).slice(-8); 
      
      const newUser = await pool.query(
        "INSERT INTO users (full_name, email, mobile, country, password_hash) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [name, email, `G-${googleId.substr(0,8)}`, 'India', randomPass] 
      );

      res.json({ success: true, user: newUser.rows[0] });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Google Auth Failed" });
  }
});



const axios = require('axios');

// --- 📰 REAL NEWS API ENGINE ---
const NEWSDATA_KEY = process.env.NEWSDATA_KEY || "";

app.get("/api/news", async (req, res) => {
  if (!NEWSDATA_KEY) {
    return res.status(500).json({ error: "Missing NEWSDATA_KEY environment variable" });
  }
  try {
    // We fetch two types of news in parallel for a "Mixup"
    // 1. Regional/State Politics (Andhra Pradesh/India)
    // 2. Agriculture/Business (Global/National)
    
    const [regionalRes, agriRes] = await Promise.all([
      axios.get(`https://newsdata.io/api/1/latest?apikey=${NEWSDATA_KEY}&country=in&category=politics,top&q=Andhra`), 
      axios.get(`https://newsdata.io/api/1/latest?apikey=${NEWSDATA_KEY}&country=in&category=business,environment&q=farming`)
    ]);

    // Helper to format data for the App
    const formatNews = (article, type) => {
      // SMART TAGGING SYSTEM (The "Brain" for recommendations later)
      let tags = [];
      if (article.title.toLowerCase().includes('govt')) tags.push('scheme');
      if (article.title.toLowerCase().includes('price')) tags.push('market');
      if (type === 'POLITICS') tags.push('politics');
      if (type === 'FARMING') tags.push('agri');

      return {
        id: article.article_id,
        title: article.title,
        desc: article.description || "Click to read full story...",
        source: article.source_id,
        image: article.image_url || "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg", // Fallback
        time: article.pubDate,
        type: type, // 'POLITICS' or 'FARMING'
        url: article.link,
        tags: tags
      };
    };

    const politics = regionalRes.data.results.map(a => formatNews(a, 'POLITICS'));
    const farming = agriRes.data.results.map(a => formatNews(a, 'FARMING'));

    // Mix them up (Shuffle) so user sees variety
    const feed = [...politics, ...farming].sort(() => Math.random() - 0.5);

    res.json({ success: true, data: feed });

  } catch (error) {
    console.error("News Fetch Error:", error.message);
    res.status(500).json({ error: "Failed to fetch real news" });
  }
});