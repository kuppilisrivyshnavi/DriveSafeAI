import { demoRoute } from '../data/demoConfig';
import { distanceAlongRouteMeters, routeLengthMeters } from '../utils/geo';

const ROUTE_STATUSES = ['active', 'under_repair'];

/**
 * Demo route analysis. Hazards are matched against route geometry with a
 * configurable corridor; repaired/inactive hazards never become warnings.
 */
export function analyzeRoute({ hazards, route = demoRoute, progressM = 0 }) {
  const corridor = route.corridorMeters ?? 60;
  const totalMeters = routeLengthMeters(route.points);

  const matched = hazards
    .filter((hazard) => ROUTE_STATUSES.includes(hazard.status))
    .map((hazard) => {
      const match = distanceAlongRouteMeters(
        { lat: hazard.latitude, lng: hazard.longitude },
        route.points
      );
      if (!match || match.distanceFromRouteM > corridor) return null;
      const ahead = match.distanceAlongRouteM - progressM;
      return {
        hazard_id: hazard.hazard_id,
        hazard_type: hazard.hazard_type,
        status: hazard.status,
        severity: hazard.severity,
        confidence: hazard.confidence,
        location_label: hazard.location_label,
        observation_count: hazard.observation_count,
        distance_from_route_m: Math.round(match.distanceFromRouteM),
        distance_along_route_m: Math.round(match.distanceAlongRouteM),
        distance_ahead_m: Math.max(0, Math.round(ahead)),
        is_ahead: ahead > 0,
        route_relevance: match.distanceFromRouteM <= 25 ? 'on_route' : 'near_route',
        position: { lat: hazard.latitude, lng: hazard.longitude },
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance_along_route_m - b.distance_along_route_m);

  const activeHazards = matched.filter((hazard) => hazard.is_ahead);

  return {
    ok: true,
    data: {
      origin: route.origin,
      destination: route.destination,
      points: route.points,
      distance_km: Number((totalMeters / 1000).toFixed(1)),
      estimated_time_min: Math.max(4, Math.round((totalMeters / 1000 / 26) * 60)),
      total_hazards_on_route: matched.length,
      active_hazards_ahead: activeHazards.length,
      hazards: matched,
      warnings: activeHazards.map((hazard) => ({
        hazard_id: hazard.hazard_id,
        hazard_type: hazard.hazard_type,
        message: `${labelFor(hazard.hazard_type)} ahead — approximately ${formatAhead(hazard.distance_ahead_m)}`,
        distance_ahead_m: hazard.distance_ahead_m,
        severity: hazard.severity,
      })),
      analyzed_at: new Date().toISOString(),
      progress_m: progressM,
      corridor_m: corridor,
    },
  };
}

function labelFor(type) {
  return String(type)
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatAhead(meters) {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function getRouteGeometry() {
  return {
    type: 'LineString',
    coordinates: demoRoute.points.map((point) => [point.lng, point.lat]),
  };
}
