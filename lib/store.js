import fs from 'fs';
import path from 'path';

const filePath = path.resolve(process.cwd(), 'trackingData.json');

// Read tracking data from JSON file
export function getTrackingData() {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([]));
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading tracking ', error);
    return [];
  }
}

// Save tracking data to JSON file
export function saveTrackingData(data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving tracking ', error);
  }
}

// Add a new tracking request
export function addTrackingRequest(newRequest) {
  const data = getTrackingData();
  data.push(newRequest);
  saveTrackingData(data);
}

// Update a tracking request's last checked price and alert time
export function updateTrackingRequest(url, email, updates) {
  const data = getTrackingData();
  const index = data.findIndex((item) => item.url === url && item.email === email);
  if (index !== -1) {
    data[index] = { ...data[index], ...updates };
    saveTrackingData(data);
  }
}
