import apiClient from './apiClient';
import { distanceMeters } from '../utils/geo';

export const DEDUP_RADIUS_M = 60;

export const MATCHABLE_STATUSES = ['active', 'pending', 'under_repair'];

function nextHazardId(hazards) {
  const highest = hazards.reduce((max, hazard) => {
    const numeric = Number(String(hazard.hazard_id).replace(/\D/g, ''));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);
  return `H-${String(highest + 1).padStart(4, '0')}`;
}

function nextObservationId(observations) {
  const numeric = observations.reduce((max, observation) => {
    const value = Number(String(observation.observation_id).replace(/\D/g, ''));
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);
  return `OBS-${String(numeric + 1).padStart(4, '0')}`;
}

/**
 * Demo implementation of the backend observation-matching step.
 * A new hazard is created only when no matching hazard exists nearby.
 * One visible defect seen across many frames therefore confirms an existing record.
 */
export function createObservationRecord(hazards, observations, input, actor = {}) {
  const observedAt = input.observed_at || new Date().toISOString();
  const point = { lat: Number(input.latitude), lng: Number(input.longitude) };
  const source = input.source || 'camera';
  const actorName = actor.name || 'Demo Driver';
  const actorEmail = actor.email || 'driver@example.com';

  const existing = hazards.find((hazard) => {
    if (hazard.hazard_type !== input.hazard_type) return false;
    if (!MATCHABLE_STATUSES.includes(hazard.status)) return false;
    const d = distanceMeters(point, { lat: hazard.latitude, lng: hazard.longitude });
    return d <= DEDUP_RADIUS_M;
  });

  const observation = {
    observation_id: nextObservationId(observations),
    hazard_id: existing?.hazard_id || null,
    source,
    hazard_type: input.hazard_type,
    confidence: input.confidence ?? null,
    latitude: point.lat,
    longitude: point.lng,
    location_accuracy_m: input.location_accuracy_m ?? null,
    location_label: input.location_label || 'Approximate device location',
    observed_at: observedAt,
    sync_status: 'synced',
    match_result: existing ? 'existing_hazard_confirmed' : 'new_hazard',
    notes: input.notes || '',
    driver_email: actorEmail,
    driver: actorName,
  };

  if (existing) {
    const updated = {
      ...existing,
      observation_count: (existing.observation_count || 1) + 1,
      last_confirmed_at: observedAt,
      confidence: Math.max(existing.confidence || 0, Number(input.confidence) || 0),
      timeline: [
        ...(existing.timeline || []),
        {
          status: existing.status,
          at: observedAt,
          note: `Confirmed by ${actorName} (observation ${observation.observation_id})`,
        },
      ],
    };
    observation.hazard_id = existing.hazard_id;
    return {
      hazards: hazards.map((hazard) => (hazard.hazard_id === existing.hazard_id ? updated : hazard)),
      observations: [observation, ...observations],
      observation,
      hazard: updated,
    };
  }

  const newHazard = {
    hazard_id: nextHazardId(hazards),
    hazard_type: input.hazard_type,
    latitude: point.lat,
    longitude: point.lng,
    location_accuracy_m: input.location_accuracy_m ?? null,
    location_label: input.location_label || 'Approximate device location',
    status: source === 'manual' ? 'pending' : 'active',
    severity: input.severity || 'medium',
    confidence: input.confidence ?? null,
    first_detected_at: observedAt,
    last_confirmed_at: observedAt,
    observation_count: 1,
    verification_status: source === 'manual' ? 'pending' : 'unverified',
    reported_by: actorName,
    source,
    notes: input.notes || '',
    timeline: [
      {
        status: source === 'manual' ? 'pending' : 'active',
        at: observedAt,
        note: source === 'manual' ? 'Manual report submitted' : 'New hazard created from observation',
      },
    ],
  };

  observation.hazard_id = newHazard.hazard_id;

  return {
    hazards: [newHazard, ...hazards],
    observations: [observation, ...observations],
    observation,
    hazard: newHazard,
  };
}

export async function getHazards(filters = {}) {
  const params = new URLSearchParams(filters).toString();
  return apiClient.get(`/hazards${params ? `?${params}` : ''}`);
}

export async function getHazardById(id) {
  return apiClient.get(`/hazards/${id}`);
}

export async function updateHazard(id, updates) {
  return apiClient.patch(`/hazards/${id}`, updates);
}

export async function createObservation(observation) {
  return apiClient.post('/observations', observation);
}
