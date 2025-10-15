import { fetchAmazonPrice } from '../../lib/scrape';
import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { url, targetPrice, email } = req.body;

  if (!url || !targetPrice || !email) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const currentPrice = await fetchAmazonPrice(url);

  if (currentPrice === null) {
    return res.status(500).json({ message: 'Failed to fetch current price' });
  }

  // Setup transporter using environment variables (Gmail SMTP)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: email,
    subject: 'Amazon Price Watcher - Test Tracking Email',
    text: `Hello,

You requested to track the following Amazon product: ${url}

Current price: $${currentPrice.toFixed(2)}
Your target price: $${Number(targetPrice).toFixed(2)}

Thank you for using Amazon Price Watcher!`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Test tracking email sent' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ message: 'Failed to send email' });
  }
}
