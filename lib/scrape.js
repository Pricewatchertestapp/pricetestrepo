import axios from 'axios';
import { load } from 'cheerio';

// Clean and normalize Amazon product URL to simple dp/ASIN format
export function cleanAmazonUrl(url) {
  try {
    const urlObj = new URL(url);

    if (!urlObj.hostname.includes('amazon.com')) {
      throw new Error('Not an Amazon URL');
    }

    // Extract ASIN from /dp/ or /gp/product/ path segments
    const asinMatch = urlObj.pathname.match(/\/(dp|gp\/product)\/([A-Z0-9]{10})/i);

    if (!asinMatch || asinMatch.length < 3) {
      throw new Error('ASIN not found in URL');
    }

    const asin = asinMatch[2];

    return `https://www.amazon.com/dp/${asin}`;
  } catch (error) {
    console.error('Error cleaning Amazon URL:', error.message);
    return null;
  }
}

// Extract price from Amazon product page HTML
export async function fetchAmazonPrice(url) {
  try {
    const cleanUrl = cleanAmazonUrl(url);
    if (!cleanUrl) {
      throw new Error('Invalid Amazon URL');
    }

    const { data } = await axios.get(cleanUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.amazon.com',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Connection': 'keep-alive',
      },
    });

    console.log('Page snippet:', data.substring(0, 500));

    const $ = load(data);

    let priceString =
        $('#priceblock_ourprice').text() ||
        $('#priceblock_dealprice').text() ||
        $('#priceblock_saleprice').text() ||
        (() => {
            const wholeSpan = $('span.a-price-whole').first();
            if (!wholeSpan.length) return '';

            const whole = wholeSpan.clone().children('span.a-price-decimal').remove().end().text().trim();
            const fraction = $('span.a-price-fraction').first().text().trim();

            if (whole && fraction) {
            return whole + '.' + fraction;
            }
            return '';
        })() ||
        $('span.a-color-price').first().text() ||
        $('span.a-price > span.a-offscreen').first().text();


    if (!priceString) {
      throw new Error('Price not found on page');
    }

    const cleanedPriceString = priceString
      .replace(/\s/g, '')
      .replace(/[^0-9.,]/g, '')
      .replace(/,(?=.*\.)/, '');

    const price = parseFloat(cleanedPriceString);

    console.log('Cleaned price string:', cleanedPriceString);
    console.log('Parsed price:', price);

    if (isNaN(price)) {
      throw new Error('Failed to parse price');
    }

    return price;
  } catch (error) {
    console.error('Error fetching Amazon price:', error.message);
    return null;
  }
}
