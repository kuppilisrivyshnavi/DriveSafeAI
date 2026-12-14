import { seedAlerts, seedHazards, seedObservations } from '../data/mockHazards';
import { mockUsers } from '../data/mockUsers';

export const DEMO_STORAGE_KEY = 'drivesafe-demo-data-v2';
export const DEMO_DATA_VERSION = 2;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function buildDemoSeed() {
  return {
    version: DEMO_DATA_VERSION,
    hazards: clone(seedHazards),
    observations: clone(seedObservations),
    alerts: clone(seedAlerts),
    users: clone(mockUsers),
    lastUpdated: new Date().toISOString(),
  };
}

export function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === DEMO_DATA_VERSION && Array.isArray(parsed.hazards)) {
        return parsed;
      }
    }
  } catch (error) {
    // Ignore corrupt or unavailable local storage and fall back to seed data.
  }
  return buildDemoSeed();
}

export function saveDemoState(state) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Private browsing may reject writes; the demo still works in memory.
  }
}

export function clearDemoState() {
  try {
    localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch (error) {
    // Ignore unavailable local storage.
  }
}
