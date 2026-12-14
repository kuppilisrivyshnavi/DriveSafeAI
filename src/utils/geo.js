const EARTH_RADIUS_M = 6371000;

const toRad = (deg) => (deg * Math.PI) / 180;

export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

function projectPointOnSegment(point, start, end) {
  const x = point.lng;
  const y = point.lat;
  const x1 = start.lng;
  const y1 = start.lat;
  const x2 = end.lng;
  const y2 = end.lat;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return { point: start, t: 0 };
  let t = ((x - x1) * dx + (y - y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));
  return {
    point: { lat: y1 + t * dy, lng: x1 + t * dx },
    t,
  };
}

export function distanceToRouteMeters(hazard, routePoints = []) {
  if (routePoints.length < 2) return Infinity;
  let best = { distance: Infinity, index: 0, t: 0, snapped: routePoints[0] };
  for (let i = 0; i < routePoints.length - 1; i += 1) {
    const start = routePoints[i];
    const end = routePoints[i + 1];
    const { point, t } = projectPointOnSegment(hazard, start, end);
    const d = distanceMeters(hazard, point);
    if (d < best.distance) {
      best = { distance: d, index: i, t, snapped: point };
    }
  }
  return best;
}

export function routeLengthMeters(routePoints = []) {
  let total = 0;
  for (let i = 0; i < routePoints.length - 1; i += 1) {
    total += distanceMeters(routePoints[i], routePoints[i + 1]);
  }
  return total;
}

export function distanceAlongRouteMeters(hazard, routePoints = []) {
  const best = distanceToRouteMeters(hazard, routePoints);
  if (!Number.isFinite(best.distance)) return null;
  let travelled = 0;
  for (let i = 0; i < best.index; i += 1) {
    travelled += distanceMeters(routePoints[i], routePoints[i + 1]);
  }
  travelled += best.t * distanceMeters(routePoints[best.index], routePoints[best.index + 1]);
  return {
    distanceFromRouteM: best.distance,
    distanceAlongRouteM: travelled,
    snapped: best.snapped,
  };
}

export function formatDistance(meters) {
  if (!Number.isFinite(meters)) return '—';
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function boundsFromPoints(points = []) {
  if (!points.length) return null;
  return points.reduce(
    (acc, point) => [
      [Math.min(acc[0][0], point.lat ?? point[0]), Math.min(acc[0][1], point.lng ?? point[1])],
      [Math.max(acc[1][0], point.lat ?? point[0]), Math.max(acc[1][1], point.lng ?? point[1])],
    ],
    [
      [points[0].lat ?? points[0][0], points[0].lng ?? points[0][1]],
      [points[0].lat ?? points[0][0], points[0].lng ?? points[0][1]],
    ]
  );
}
