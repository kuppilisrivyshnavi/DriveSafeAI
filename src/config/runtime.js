const configuredBaseUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim();

export const DATA_MODE = 'browser-demo';
export const API_BASE_URL = configuredBaseUrl || 'http://localhost:5000/api';
export const API_CONFIGURED = Boolean(configuredBaseUrl);

const apiStatus = API_CONFIGURED
  ? {
      status: 'Configured, unused',
      note: 'A base URL is configured, but demo pages still make no API requests.',
      tone: 'neutral',
    }
  : {
      status: 'Not connected',
      note: 'Proposed backend boundary only; demo pages make no API requests.',
      tone: 'danger',
    };

export const integrationRows = [
  {
    key: 'demo-store',
    name: 'Browser demo store',
    status: 'Connected',
    connected: true,
    tone: 'ok',
    detail:
      'Hazards, observations, alerts and users persist only in this browser via localStorage.',
  },
  {
    key: 'flask',
    name: 'Flask API boundary',
    ...apiStatus,
    connected: false,
    detail: apiStatus.note,
  },
  {
    key: 'yolo',
    name: 'YOLO detection model',
    status: 'Simulated',
    connected: false,
    tone: 'repair',
    detail: 'Detection results and bounding boxes are demo fixtures. No model runs here.',
  },
  {
    key: 'mysql',
    name: 'MySQL database',
    status: 'Not connected',
    connected: false,
    tone: 'danger',
    detail: 'No database connection exists. The browser demo store is the only persistence.',
  },
  {
    key: 'osrm',
    name: 'OSRM routing',
    status: 'Not connected',
    connected: false,
    tone: 'danger',
    detail: 'A fixed route geometry is analyzed locally; no routing service is called.',
  },
  {
    key: 'gps',
    name: 'Device GPS',
    status: 'Simulated',
    connected: false,
    tone: 'repair',
    detail: 'Illustrative coordinates are used unless you enable the browser camera flow.',
  },
  {
    key: 'camera',
    name: 'Webcam',
    status: 'Optional',
    connected: false,
    tone: 'neutral',
    detail: 'Browser permission may be requested on the detection page. No frames leave this device.',
  },
];

export const statusStripKeys = ['demo-store', 'flask', 'yolo', 'mysql'];

export function getIntegrationRow(key) {
  return integrationRows.find((row) => row.key === key) || null;
}
