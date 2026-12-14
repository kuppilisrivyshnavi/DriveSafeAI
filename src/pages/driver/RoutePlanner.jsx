import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  Info,
  MapPin,
  Navigation,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/shared/PageHeader';
import HazardMapView from '../../components/map/HazardMapView';
import HazardDetailDrawer from '../../components/shared/HazardDetailDrawer';
import EmptyState from '../../components/shared/EmptyState';
import { HazardStatusBadge, HazardTypeBadge, SeverityBadge, labelize } from '../../components/shared/Badges';
import { useAuth } from '../../app/providers/AuthProvider';
import { useDemoData } from '../../app/providers/DemoDataProvider';
import { demoRoute } from '../../data/demoConfig';
import { analyzeRoute } from '../../services/routeService';
import { formatDistance } from '../../utils/geo';
import { formatTime } from '../../utils/format';

const CORRIDOR_OPTIONS = [
  { value: 10, label: '10 m — strict' },
  { value: 30, label: '30 m — moderate' },
  { value: 60, label: '60 m — default' },
];

function buildRoute(reversed, corridorMeters) {
  const base = reversed
    ? {
        ...demoRoute,
        origin: demoRoute.destination,
        destination: demoRoute.origin,
        points: [...demoRoute.points].reverse(),
      }
    : demoRoute;
  return { ...base, corridorMeters };
}

export default function RoutePlanner() {
  const { user } = useAuth();
  const { hazards, observations, addRouteWarning } = useDemoData();
  const [reversed, setReversed] = useState(false);
  const [corridorMeters, setCorridorMeters] = useState(demoRoute.corridorMeters);
  const [fitKey, setFitKey] = useState(0);
  const [lastAnalyzed, setLastAnalyzed] = useState(new Date());
  const [selectedHazard, setSelectedHazard] = useState(null);

  const route = useMemo(() => buildRoute(reversed, corridorMeters), [reversed, corridorMeters]);
  const analysis = useMemo(() => analyzeRoute({ hazards, route }).data, [hazards, route]);
  const warnings = useMemo(
    () =>
      analysis.hazards.filter((hazard) => hazard.is_ahead).slice().sort((a, b) => a.distance_ahead_m - b.distance_ahead_m),
    [analysis]
  );

  const matchedHazards = useMemo(
    () =>
      hazards.filter((hazard) =>
        analysis.hazards.some((item) => item.hazard_id === hazard.hazard_id)
      ),
    [analysis, hazards]
  );

  const handleAnalyze = () => {
    setLastAnalyzed(new Date());
    setFitKey((value) => value + 1);
    let warningAdded = false;
    if (warnings.length && user?.email) {
      const nearest = warnings[0];
      warningAdded = addRouteWarning({
        hazard_id: nearest.hazard_id,
        driver_email: user.email,
        driver: user.name,
        message: `${labelize(nearest.hazard_type)} ahead on your demo route - approximately ${formatDistance(nearest.distance_ahead_m)}`,
      });
    }
    toast.success(
      analysis.active_hazards_ahead
        ? `${analysis.active_hazards_ahead} warning(s) matched to this demo route.${warningAdded ? ' Advance warning added to Alert History.' : ''}`
        : 'Route analyzed - no active warnings matched.'
    );
  };

  const swapDirection = () => {
    setReversed((value) => !value);
    setLastAnalyzed(new Date());
    setFitKey((value) => value + 1);
  };

  const changeOrigin = (label) => {
    setReversed(label === demoRoute.destination.label);
    setLastAnalyzed(new Date());
    setFitKey((value) => value + 1);
  };

  const changeDestination = (label) => {
    setReversed(label === demoRoute.origin.label);
    setLastAnalyzed(new Date());
    setFitKey((value) => value + 1);
  };

  const changeCorridor = (value) => {
    setCorridorMeters(Number(value));
    setLastAnalyzed(new Date());
  };

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Route planner · journey-specific view"
        title="What lies ahead on this route?"
        description="Match active shared hazards to a route corridor and order them by approximate distance ahead. This is not a turn-by-turn navigation service."
        actions={
          <>
            <Link to="/driver/hazards" className="btn btn-secondary">
              <MapPin size={16} /> Explore all hazards
            </Link>
            <button type="button" className="btn btn-primary" onClick={handleAnalyze}>
              <Sparkles size={16} /> Analyze route
            </button>
          </>
        }
      />

      <div className="route-layout">
        <div className="route-panel">
          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Demo journey setup</h2>
              <span className="badge badge-info">Demo geometry</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Analyze one illustrative route with selectable direction and corridor width. This still does not call
              OSRM or a live road network.
            </p>

            <div className="mt-4 relative">
              <div className="space-y-2">
                <div className="field">
                  <label htmlFor="route-origin">From</label>
                  <div className="location-input pr-10">
                    <span className="route-dot start" />
                    <select
                      id="route-origin"
                      className="min-w-0 flex-1 bg-transparent font-semibold text-ink outline-none"
                      value={route.origin.label}
                      onChange={(event) => changeOrigin(event.target.value)}
                    >
                      <option value={demoRoute.origin.label}>{demoRoute.origin.label}</option>
                      <option value={demoRoute.destination.label}>{demoRoute.destination.label}</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="route-destination">To</label>
                  <div className="location-input pr-10">
                    <span className="route-dot end" />
                    <select
                      id="route-destination"
                      className="min-w-0 flex-1 bg-transparent font-semibold text-ink outline-none"
                      value={route.destination.label}
                      onChange={(event) => changeDestination(event.target.value)}
                    >
                      <option value={demoRoute.destination.label}>{demoRoute.destination.label}</option>
                      <option value={demoRoute.origin.label}>{demoRoute.origin.label}</option>
                    </select>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="swap-btn"
                onClick={swapDirection}
                aria-label="Swap origin and destination"
                title="Swap direction"
              >
                <ArrowDownUp size={15} />
              </button>
            </div>

            <div className="field mt-3">
              <label htmlFor="route-corridor">Corridor width</label>
              <select
                id="route-corridor"
                className="select"
                value={corridorMeters}
                onChange={(event) => changeCorridor(event.target.value)}
              >
                {CORRIDOR_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <p className="mt-1 text-[10px] leading-relaxed text-faint">
                Hazards within this distance of the demo line are matched. A stricter corridor can remove borderline
                warnings.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-soft px-3 py-2 text-[10.5px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <RouteIcon size={13} /> {route.points.length} route vertices
              </span>
              <span>{route.corridorMeters} m corridor</span>
            </div>

            <button type="button" className="btn btn-primary mt-4 w-full" onClick={handleAnalyze}>
              <Navigation size={16} /> Run route analysis
            </button>
            <div className="mt-2 text-center text-[10px] text-faint">
              Last analyzed {formatTime(lastAnalyzed)} · update is immediate after status changes
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="card-title">Route summary</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-surface-soft p-3">
                <div className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">Distance</div>
                <div className="mt-1 text-[20px] font-bold tabular text-ink">{analysis.distance_km} km</div>
                <div className="text-[9.5px] text-faint">Illustrative</div>
              </div>
              <div className="rounded-lg border border-line bg-surface-soft p-3">
                <div className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">Time estimate</div>
                <div className="mt-1 text-[20px] font-bold tabular text-ink">~{analysis.estimated_time_min} min</div>
                <div className="text-[9.5px] text-faint">Not live traffic</div>
              </div>
              <div className="rounded-lg border border-line bg-surface-soft p-3">
                <div className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">Matched hazards</div>
                <div className="mt-1 text-[20px] font-bold tabular text-ink">{analysis.total_hazards_on_route}</div>
                <div className="text-[9.5px] text-faint">Active / under repair</div>
              </div>
              <div className="rounded-lg border border-line bg-surface-soft p-3">
                <div className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">Warnings ahead</div>
                <div className={`mt-1 text-[20px] font-bold tabular ${analysis.active_hazards_ahead ? 'text-warn' : 'text-ok'}`}>
                  {analysis.active_hazards_ahead}
                </div>
                <div className="text-[9.5px] text-faint">Ordered by distance</div>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-brand-soft/60 p-2.5 text-[10px] leading-relaxed text-brand-strong">
              <Info size={12} className="mt-0.5 flex-shrink-0" />
              Repaired and inactive hazards are excluded from warnings. Under-repair hazards remain visible.
            </div>
          </div>
        </div>

        <div className="route-map-col">
          <div className="card overflow-hidden">
            <div className="card-head">
              <div>
                <h2 className="card-title">Route map</h2>
                <p className="section-note">Violet line is the demo route corridor; markers are matched hazards.</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFitKey((value) => value + 1)}>
                <Crosshair size={14} /> Fit
              </button>
            </div>
            <div className="p-3">
              <HazardMapView
                hazards={matchedHazards}
                routePoints={route.points}
                showEndpoints
                showInactive={false}
                center={route.origin}
                zoom={14}
                selectedId={selectedHazard?.hazard_id}
                onSelect={setSelectedHazard}
                height={330}
                fitKey={`${fitKey}-${reversed}`}
                emptyLabel="No active hazards matched to this route."
              />
            </div>
          </div>

          <div className="card mt-4">
            <div className="card-head">
              <div>
                <h2 className="card-title">Warnings ahead</h2>
                <p className="section-note">Sorted from origin to destination</p>
              </div>
              <span className="badge badge-pending">{warnings.length} warning(s)</span>
            </div>
            <div className="card-body">
              {warnings.length ? (
                <div className="space-y-2.5">
                  {warnings.map((warning, index) => (
                    <button
                      key={warning.hazard_id}
                      type="button"
                      className="warning-card w-full text-left"
                      onClick={() => setSelectedHazard(hazards.find((hazard) => hazard.hazard_id === warning.hazard_id))}
                    >
                      <div className="flex items-start gap-3">
                        <span className="warning-index">{String(index + 1).padStart(2, '0')}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <HazardTypeBadge type={warning.hazard_type} />
                            <SeverityBadge severity={warning.severity} />
                            <HazardStatusBadge status={warning.status} />
                          </div>
                          <div className="mt-2 flex flex-wrap items-baseline gap-2">
                            <span className="text-[18px] font-bold tabular text-ink">
                              {warning.is_ahead ? formatDistance(warning.distance_ahead_m) : 'Passed'}
                            </span>
                            <span className="text-[10.5px] text-muted">ahead · approx.</span>
                          </div>
                          <div className="mt-1 text-[11px] text-muted">{warning.location_label}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-faint">
                            <span className="mono">{warning.hazard_id}</span>
                            <span>·</span>
                            <span>{warning.observation_count} observations</span>
                            <span>·</span>
                            <span>{warning.distance_from_route_m} m from route centre</span>
                          </div>
                        </div>
                        <ArrowRight size={15} className="mt-1 flex-shrink-0 text-faint" />
                      </div>
                    </button>
                  ))}
                  <div className="flex items-start gap-2 pt-1 text-[10px] leading-relaxed text-faint">
                    <AlertTriangle size={11} className="mt-0.5 flex-shrink-0" />
                    Distances are estimated from demo route geometry. Warnings do not replace driver observation.
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={CheckCircle2}
                  title="No active warnings on this route"
                  description="No active or under-repair hazards match the 60 m route corridor in the current demo dataset."
                  action={
                    <Link to="/admin/hazards" className="btn btn-secondary btn-sm">
                      Review hazard statuses
                    </Link>
                  }
                />
              )}
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-muted" />
              <div className="text-[11px] font-semibold text-soft">How the demo matches hazards</div>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
              Each active or under-repair hazard is projected onto the nearest route segment. If it lies within
              {` ${route.corridorMeters} m `}of the route, its distance along the route is used to place the
              warning.
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-[10.5px] leading-relaxed text-muted">
            <ShieldCheck size={14} className="mt-0.5 flex-shrink-0 text-ok" />
            <span>
              Route safety is not guaranteed. The prototype cannot detect every hazard, and reported hazards may
              be inaccurate or outdated.
            </span>
          </div>
        </div>
      </div>

      <HazardDetailDrawer
        open={Boolean(selectedHazard)}
        hazard={selectedHazard}
        observations={observations}
        onClose={() => setSelectedHazard(null)}
      />
    </div>
  );
}


