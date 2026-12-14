import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, Crosshair, MapPin } from 'lucide-react';
import { hazardTypes } from '../../data/mockHazards';
import { HazardStatusBadge } from '../shared/Badges';
import { formatDistance } from '../../utils/geo';

function MapController({ fitPoints, center, zoom, fitKey }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (fitPoints && fitPoints.length > 1) {
        const bounds = L.latLngBounds(fitPoints.map((point) => [point.lat, point.lng]));
        map.fitBounds(bounds, { padding: [44, 44], maxZoom: 16 });
      } else if (center) {
        map.setView([center.lat, center.lng], zoom || 14);
      }
      map.invalidateSize();
    }, 120);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, fitKey]);

  return null;
}

function buildIcon(hazard) {
  const type = hazardTypes.find((item) => item.value === hazard.hazard_type);
  const color = type?.color || '#657487';
  const short = type?.short || 'HZ';
  const inactive = ['repaired', 'inactive'].includes(hazard.status);
  return L.divIcon({
    className: '',
    html: `<div class="hazard-marker" style="background:${inactive ? '#8b97a6' : color};opacity:${inactive ? 0.7 : 1}">${short}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

function endpointIcon(label) {
  return L.divIcon({
    className: '',
    html: `<div style="display:grid;place-items:center;width:28px;height:28px;border-radius:999px;background:#6d4ae6;color:#fff;border:2px solid #fff;box-shadow:0 3px 8px rgba(16,36,58,.3);font-size:11px;font-weight:800">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export default function HazardMapView({
  hazards = [],
  center,
  zoom = 14,
  routePoints = [],
  showEndpoints = false,
  showInactive = true,
  selectedId,
  onSelect,
  height = 460,
  fitKey,
  emptyLabel = 'No hazards match the current filters.',
}) {
  const [tileError, setTileError] = useState(false);
  const visible = useMemo(
    () => hazards.filter((hazard) => showInactive || !['repaired', 'inactive'].includes(hazard.status)),
    [hazards, showInactive]
  );

  const fitPoints = useMemo(() => {
    const points = [...routePoints];
    visible.forEach((hazard) => points.push({ lat: hazard.latitude, lng: hazard.longitude }));
    return points;
  }, [visible, routePoints]);

  const mapCenter = center || { lat: 17.4442, lng: 78.3725 };
  const selected = visible.find((hazard) => hazard.hazard_id === selectedId);

  return (
    <div className="map-frame" style={{ height }}>
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ tileerror: () => setTileError(true) }}
        />

        <MapController
          fitPoints={fitPoints}
          center={mapCenter}
          zoom={zoom}
          fitKey={fitKey || JSON.stringify(fitPoints.length)}
        />

        {routePoints.length > 1 && (
          <>
            <Polyline
              positions={routePoints.map((point) => [point.lat, point.lng])}
              pathOptions={{ color: '#ffffff', weight: 9, opacity: 0.85 }}
            />
            <Polyline
              positions={routePoints.map((point) => [point.lat, point.lng])}
              pathOptions={{ color: '#8b5cf6', weight: 4.5, opacity: 0.95 }}
            />
            {showEndpoints && (
              <>
                <Marker position={[routePoints[0].lat, routePoints[0].lng]} icon={endpointIcon('A')} />
                <Marker
                  position={[
                    routePoints[routePoints.length - 1].lat,
                    routePoints[routePoints.length - 1].lng,
                  ]}
                  icon={endpointIcon('B')}
                />
              </>
            )}
          </>
        )}

        {visible.map((hazard) => (
          <Marker
            key={hazard.hazard_id}
            position={[hazard.latitude, hazard.longitude]}
            icon={buildIcon(hazard)}
            eventHandlers={{ click: () => onSelect?.(hazard) }}
          >
            <Popup>
              <div style={{ minWidth: 190 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#172433' }}>
                  <AlertTriangle size={14} style={{ color: '#d98a19' }} />
                  {labelize(hazard.hazard_type)}
                </div>
                <div style={{ color: '#657487', marginTop: 3, fontSize: 11 }}>{hazard.hazard_id}</div>
                <div style={{ marginTop: 6, color: '#3d4d61' }}>{hazard.location_label}</div>
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <HazardStatusBadge status={hazard.status} />
                  <span style={{ fontSize: 10.5, color: '#8b97a6' }}>
                    ±{Math.round(hazard.location_accuracy_m || 0)} m
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelect?.(hazard)}
                  style={{
                    marginTop: 9,
                    width: '100%',
                    height: 30,
                    borderRadius: 7,
                    border: 0,
                    background: '#8b5cf6',
                    color: '#fff',
                    fontSize: 11.5,
                    fontWeight: 650,
                    cursor: 'pointer',
                  }}
                >
                  View details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        {selected && Number.isFinite(selected.location_accuracy_m) && (
          <Circle
            center={[selected.latitude, selected.longitude]}
            radius={selected.location_accuracy_m}
            pathOptions={{ color: '#8b5cf6', weight: 1, fillColor: '#8b5cf6', fillOpacity: 0.08 }}
          />
        )}
      </MapContainer>

      <div className="map-badge">
        <Crosshair size={12} />
        {visible.length} shown · approximate positions
      </div>

      <div className="map-legend">
        <span className="legend-item"><span className="swatch" style={{ background: '#16845b' }} />Active</span>
        <span className="legend-item"><span className="swatch" style={{ background: '#d98a19' }} />Pending</span>
        <span className="legend-item"><span className="swatch" style={{ background: '#7c5cd6' }} />Under repair</span>
        {showInactive && (
          <span className="legend-item"><span className="swatch" style={{ background: '#8b97a6' }} />Repaired / inactive</span>
        )}
      </div>

      {tileError && (
        <div className="absolute inset-x-3 bottom-14 z-[500] flex items-start gap-2 rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-[11.5px] text-warn-ink">
          <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
          <span>
            Map tiles could not load. Check your connection — the hazard list and details remain available.
          </span>
        </div>
      )}

      {!visible.length && (
        <div className="pointer-events-none absolute inset-0 z-[400] grid place-items-center bg-surface/40">
          <div className="rounded-lg border border-line bg-surface/95 px-4 py-3 text-center shadow-sm">
            <MapPin size={18} className="mx-auto mb-1 text-faint" />
            <div className="text-[12.5px] font-medium text-ink">{emptyLabel}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function formatHazardDistance(meters) {
  return formatDistance(meters);
}

function labelize(value) {
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}


