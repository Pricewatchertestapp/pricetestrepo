import { fetchAmazonPrice } from '../../lib/scrape';

export default async function handler(req, res) {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ message: 'Missing url parameter' });
  }

  const price = await fetchAmazonPrice(url);

  if (price === null) {
    return res.status(500).json({ message: 'Failed to fetch price' });
  }

  res.status(200).json({ price });
}
