import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

/**
 * ✅ cPanel SMTP Transporter
 * (NOT Gmail)
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // mail.yourdomain.com
  port: Number(process.env.SMTP_PORT), // 465 or 587
  secure: process.env.SMTP_PORT == "465", // true for 465, false for 587
  auth: {
    user: process.env.EMAIL_USER, // your cPanel email
    pass: process.env.EMAIL_PASS, // email password
    },
   tls: {
    rejectUnauthorized: false, // 🔥 IMPORTANT FIX
  },
});

/**
 * Test SMTP connection (optional but useful)
 */
transporter.verify((error, success) => {
  if (error) {
    console.log("❌ SMTP Error:", error);
  } else {
    console.log("✅ SMTP Ready to send emails");
  }
});

/**
 * Contact Route
 */
app.post("/api/contact", async (req, res) => {
  const { name, email, company, service, budget, timeline, message } = req.body;

  try {
    // 📩 EMAIL TO YOU
    await transporter.sendMail({
      from: `"MrBitX Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `🚀 New Project: ${service}`,
      html: `
        <h2>New Contact Form</h2>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Company:</b> ${company}</p>
        <p><b>Service:</b> ${service}</p>
        <p><b>Budget:</b> ${budget}</p>
        <p><b>Timeline:</b> ${timeline}</p>
        <p><b>Message:</b><br/> ${message}</p>
      `,
    });

    // 📩 AUTO REPLY TO CLIENT
    await transporter.sendMail({
      from: `"MrBitX Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "We received your message - MrBitX",
      html: `
        <h3>Hi ${name},</h3>
        <p>Thanks for contacting <b>MrBitX</b> 🚀</p>
        <p>We received your project details and will reply within 24 hours.</p>
        <br/>
        <p>— MrBitX Team</p>
      `,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.log("❌ EMAIL ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Health check
 */
app.get("/", (req, res) => {
  res.send("API Running 🚀");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});