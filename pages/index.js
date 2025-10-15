import { useState, useEffect } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [currentPrice, setCurrentPrice] = useState(null);
  const [status, setStatus] = useState('');
  const [fetchError, setFetchError] = useState('');

  // Status for manual price check trigger
  const [manualCheckStatus, setManualCheckStatus] = useState('');

  // Debounce price scraping after URL input
  useEffect(() => {
    if (!url) {
      setCurrentPrice(null);
      setFetchError('');
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        setFetchError('');
        setStatus('Fetching current price...');
        const res = await fetch(`/api/testPrice?url=${encodeURIComponent(url)}`);
        const data = await res.json();
        if (res.ok) {
          setCurrentPrice(data.price);
          setStatus('');
        } else {
          setCurrentPrice(null);
          setFetchError(data.message || 'Failed to fetch price');
          setStatus('');
        }
      } catch (error) {
        setCurrentPrice(null);
        setFetchError(error.message);
        setStatus('');
      }
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [url]);

  const sendConfirmationEmail = async () => {
    if (!url || !email || !targetPrice) {
      setStatus('Please fill in URL, email, and target price.');
      return;
    }
    if (currentPrice === null) {
      setStatus('Current price not fetched yet; please wait.');
      return;
    }

    setStatus('Sending confirmation email...');

    try {
      const res = await fetch('/api/testTrackingEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, email, targetPrice }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('Confirmation email sent successfully!');
      } else {
        setStatus('Error: ' + data.message);
      }
    } catch (error) {
      setStatus('Error: ' + error.message);
    }
  };

  const triggerPriceCheck = async () => {
    setManualCheckStatus('Checking prices...');
    try {
      const res = await fetch('/api/checkPrices', { method: 'POST' });
      if (res.ok) {
        setManualCheckStatus('Price check complete and emails sent if applicable.');
      } else {
        const data = await res.json();
        setManualCheckStatus('Error: ' + data.message);
      }
    } catch (error) {
      setManualCheckStatus('Error: ' + error.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <h1>Amazon Price Watcher</h1>

      <label htmlFor="url" style={{ display: 'block', marginTop: 20 }}>
        Amazon Product URL:
      </label>
      <input
        id="url"
        type="text"
        placeholder="https://www.amazon.com/dp/B09..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ width: '100%', padding: 8 }}
      />

      {fetchError && (
        <p style={{ color: 'red', marginTop: 5 }}>{fetchError}</p>
      )}

      {currentPrice !== null && (
        <p style={{ marginTop: 5, fontWeight: 'bold' }}>
          Current Price: ${currentPrice.toFixed(2)}
        </p>
      )}

      <label htmlFor="email" style={{ display: 'block', marginTop: 20 }}>
        Email Address:
      </label>
      <input
        id="email"
        type="email"
        placeholder="your.email@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ width: '100%', padding: 8 }}
      />

      <label htmlFor="targetPrice" style={{ display: 'block', marginTop: 20 }}>
        Target Price ($):
      </label>
      <input
        id="targetPrice"
        type="number"
        step="0.01"
        placeholder="Your desired target price"
        value={targetPrice}
        onChange={(e) => setTargetPrice(e.target.value)}
        style={{ width: '100%', padding: 8 }}
      />

      <button
        onClick={sendConfirmationEmail}
        disabled={!url || !email || !targetPrice || currentPrice === null}
        style={{
          marginTop: 30,
          width: '100%',
          padding: 10,
          backgroundColor: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 5,
          cursor: 'pointer',
        }}
      >
        Send Confirmation Email
      </button>

      <p style={{ marginTop: 20, fontWeight: 'bold' }}>{status}</p>

      <hr style={{ margin: '40px 0' }} />

      <button
        onClick={triggerPriceCheck}
        style={{
          padding: '10px',
          width: '100%',
          backgroundColor: '#15803d',
          color: 'white',
          border: 'none',
          borderRadius: 5,
          cursor: 'pointer',
        }}
      >
        Run Price Check Now
      </button>
      <p style={{ marginTop: 10, fontWeight: 'bold', color: '#15803d' }}>{manualCheckStatus}</p>
    </div>
  );
}
