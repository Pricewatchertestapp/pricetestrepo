import { addTrackingRequest } from '../../lib/store';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { url, targetPrice, email } = req.body;

  if (!url || !targetPrice || !email) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  addTrackingRequest({ url, targetPrice: Number(targetPrice), email, lastCheckedPrice: null, lastAlertSent: null });

  res.status(200).json({ message: 'Tracking request added' });
}
