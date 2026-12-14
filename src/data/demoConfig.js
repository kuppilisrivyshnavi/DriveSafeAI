/**
 * Single source of truth for the demo geography.
 * Hyderabad sample area — coordinates are illustrative, not verified reports.
 */
export const demoArea = {
  name: 'Hitech City — Gachibowli',
  city: 'Hyderabad, Telangana',
  center: { lat: 17.4442, lng: 78.3725 },
  zoom: 14,
  note: 'Illustrative sample area. Coordinates are not real verified road reports.',
};

export const demoRoute = {
  origin: {
    label: 'Hitech City Metro Station',
    detail: 'Hitech City, Hyderabad',
    lat: 17.4483,
    lng: 78.3915,
  },
  destination: {
    label: 'Gachibowli Sports Stadium',
    detail: 'Gachibowli, Hyderabad',
    lat: 17.4401,
    lng: 78.3489,
  },
  points: [
    { lat: 17.4483, lng: 78.3915 },
    { lat: 17.4474, lng: 78.3868 },
    { lat: 17.4464, lng: 78.382 },
    { lat: 17.4452, lng: 78.3776 },
    { lat: 17.4439, lng: 78.3728 },
    { lat: 17.4426, lng: 78.368 },
    { lat: 17.4414, lng: 78.3628 },
    { lat: 17.4405, lng: 78.3575 },
    { lat: 17.4398, lng: 78.352 },
    { lat: 17.4401, lng: 78.3489 },
  ],
  corridorMeters: 60,
};

export const demoDetection = {
  hazard_type: 'pothole',
  confidence: 0.91,
  latitude: 17.4446,
  longitude: 78.3746,
  location_accuracy_m: 9.4,
  severity: 'medium',
  nearLabel: 'Hitech City Main Road, near Cyber Towers',
};

export const demoCredentials = {
  driver: { email: 'driver@example.com', password: 'password123', role: 'driver' },
  admin: { email: 'admin@example.com', password: 'admin123', role: 'admin' },
};
