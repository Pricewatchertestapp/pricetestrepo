import { getTrackingData, updateTrackingRequest } from '../../lib/store';
import { fetchAmazonPrice } from '../../lib/scrape';
import nodemailer from 'nodemailer';

async function sendPriceDropEmail(to, url, currentPrice, targetPrice) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to,
    subject: 'Price Drop Alert from Amazon Price Watcher',
    text: `Good news!

The price for the product you are tracking has dropped below your target price.

Product URL: ${url}
Current Price: $${currentPrice.toFixed(2)}
Your Target Price: $${targetPrice.toFixed(2)}

Check it out before it’s gone!

- Amazon Price Watcher`,
  };

  await transporter.sendMail(mailOptions);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const trackingData = getTrackingData();

  for (const item of trackingData) {
    try {
      const currentPrice = await fetchAmazonPrice(item.url);

      if (currentPrice === null) continue;

      const now = Date.now();
      const alertCooldown = 24 * 60 * 60 * 1000; // 24hrs

      if (
        currentPrice <= item.targetPrice &&
        (!item.lastAlertSent || now - new Date(item.lastAlertSent).getTime() > alertCooldown)
      ) {
        await sendPriceDropEmail(item.email, item.url, currentPrice, item.targetPrice);
        updateTrackingRequest(item.url, item.email, { lastAlertSent: new Date().toISOString() });
      }

      updateTrackingRequest(item.url, item.email, { lastCheckedPrice: currentPrice });
    } catch (error) {
      console.error('Error processing item:', item, error);
    }
  }

  res.status(200).json({ message: 'Price check completed' });
}
console.log(`Checking item: ${item.url} for user: ${item.email}`);

if (currentPrice <= item.targetPrice) {
  console.log(`Price ${currentPrice} <= target ${item.targetPrice}, sending alert.`);
} else {
  console.log(`Price ${currentPrice} > target ${item.targetPrice}, no alert.`);
}
