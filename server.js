require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// 🔁 Feedback Route (Gemini API)
app.post('/feedback', async (req, res) => {
  const { text } = req.body;
  console.log(`📥 Input: "${text}"`);

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ message: "Invalid input" });
  }

  try {
    const response = await axios.post(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
  {
    contents: [{
      role: 'user',
      parts: [{ text: `Correct this sentence grammatically and naturally: "${text}"` }]
    }]
  },
  {
    headers: { 'Content-Type': 'application/json' }
  }
);

    const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || text;
    console.log("✅ Gemini Response:", reply);
    res.json({ corrected: reply });

  } catch (error) {
    console.error("❌ Gemini API error:", error.response?.data || error.message);
    res.status(500).json({ message: "Failed to get correction." });
  }
});
// 💬 Chatbot Route (Gemini API for AI Assistant)
app.post('/chat', async (req, res) => {
  const { message } = req.body;
  console.log(`💭 Chat Prompt: "${message}"`);

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ reply: "Invalid input" });
  }

  try {
    const response = await axios.post(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
  {
    contents: [
      {
        role: 'user',
        parts: [{ text: `You are ClearSpeak AI, a friendly English improvement coach. Reply helpfully to: "${message}"` }]
      }
    ]
  },
  {
    headers: { 'Content-Type': 'application/json' }
  }
);

    const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn’t get that.";
    console.log("🤖 Gemini Chat Reply:", reply);
    res.json({ reply });

  } catch (error) {
    console.error("❌ Chat error:", error.response?.data || error.message);
    res.status(500).json({ reply: "Error contacting Gemini API" });
  }
});

// Contact Form Route (Email via Nodemailer)
app.post('/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'rudranshsingh6543@gmail.com',         
        pass: 'jhgdlatkkiemphxl'        
      }
    });

    const mailOptions = {
      from: email,
      to: ['rudranshsingh6543@gmail.com', 'jaichadha04@gmail.com'], 
           
      subject: `New Contact Form Message from ${name}`,
      text: `✉️ Name: ${name}\n📧 Email: ${email}\n📝 Message:\n${message}`
    };

    await transporter.sendMail(mailOptions);
    console.log("📤 Email sent successfully");
    res.json({ message: 'Email sent successfully!' });

  } catch (error) {
    console.error("❌ Email failed:", error);
    res.status(500).json({ message: 'Failed to send email' });
  }
});

// 🚀 Start Server
app.listen(PORT, () => {
  console.log(`🟢 ClearSpeak API running at http://localhost:${PORT}`);
});
