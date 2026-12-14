import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Database,
  GitBranch,
  MapPin,
  Route,
  Server,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import PublicHeader from '../../components/public/PublicHeader';
import PublicFooter from '../../components/public/PublicFooter';
import { hazardTypes } from '../../data/mockHazards';

const realToday = [
  'Interactive hazard map using OpenStreetMap tiles',
  'Route selection and route-corridor hazard matching in the browser',
  'Shared observation and hazard records persisted in local demo storage',
  'Admin verification, rejection, repair and reopen actions',
  'Demo driver and admin accounts with role-based access',
];

const simulated = [
  'Road defect detection model results and confidence values',
  'Vehicle GPS feed and camera frames',
  'Flask API, YOLO inference and MySQL persistence',
  'OSRM road-network routing and real travel times',
  'Multi-user server synchronization',
];

export default function AboutPage() {
  return (
    <div className="public-shell">
      <PublicHeader />

      <main>
        <section className="public-page-hero">
          <div className="public-wrap">
            <div className="eyebrow">About the project</div>
            <h1>Why a shared hazard record matters.</h1>
            <p>
              DriveSafe AI is a research and demonstration project about the gap between what one driver sees
              and what the next driver knows. It is not a production road-safety service.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/login" className="btn btn-primary">
                Try the demo <ArrowRight size={16} />
              </Link>
              <a href="#status" className="btn btn-secondary">See prototype status</a>
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-wrap grid gap-10 lg:grid-cols-2 lg:items-start">
            <div>
              <div className="eyebrow">The idea</div>
              <h2 className="mt-2 text-[clamp(1.5rem,2.8vw,2rem)] font-[720] leading-tight tracking-[-0.03em] text-ink">
                A hazard seen once should help the next vehicle.
              </h2>
              <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-secondary">
                <p>
                  In the prototype, Vehicle A observes a road defect and submits an observation with an
                  approximate device location. The shared record groups nearby observations of the same type
                  into one hazard.
                </p>
                <p>
                  Later, Vehicle B selects a route. Hazards near that route geometry are matched and returned
                  as ordered warnings, with an approximate distance ahead. Vehicle B does not need to run
                  detection to benefit.
                </p>
                <p>
                  Administrators can verify a hazard, reject a false report, mark it under repair, or mark it
                  repaired. Repaired and inactive hazards are excluded from active route warnings.
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="card p-4">
                  <Camera size={18} className="text-brand" />
                  <div className="mt-2 text-[13px] font-semibold text-ink">Detection is one input</div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                    A model result is only useful if it becomes a durable, shared observation.
                  </p>
                </div>
                <div className="card p-4">
                  <Route size={18} className="text-brand" />
                  <div className="mt-2 text-[13px] font-semibold text-ink">Context changes the warning</div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                    The same hazard matters differently depending on the route being driven.
                  </p>
                </div>
              </div>
            </div>

            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-ink">Four supported pavement classes</h2>
                <span className="badge badge-neutral">Scope</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {hazardTypes.map((type) => (
                  <div key={type.value} className="flex items-start gap-3 rounded-lg border border-line bg-surface-soft p-3">
                    <span className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ background: type.color }} />
                    <div>
                      <div className="text-[12.5px] font-semibold text-ink">{type.label}</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-muted">
                        {type.value === 'pothole' && 'A depression or hole in the road surface.'}
                        {type.value === 'longitudinal_crack' && 'A crack running parallel to the direction of travel.'}
                        {type.value === 'transverse_crack' && 'A crack crossing the carriageway.'}
                        {type.value === 'alligator_crack' && 'Interconnected cracks resembling an alligator’s skin.'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-warn-soft p-3 text-[11px] leading-relaxed text-warn-ink">
                <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                <span>Oil spills, debris and other obstruction classes are intentionally not claimed in this scope.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section alt" id="status">
          <div className="public-wrap">
            <div className="section-head">
              <div className="eyebrow">Prototype status</div>
              <h2>What is implemented today, and what is simulated.</h2>
              <p>
                The interface is a working frontend prototype with demo data. Backend integration points are
                defined but are not running in this environment.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="card p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-ok" />
                  <h3 className="text-[14px] font-semibold text-ink">Working in the browser demo</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {realToday.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-secondary">
                      <CheckCircle2 size={14} className="mt-0.5 flex-shrink-0 text-ok" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-2">
                  <XCircle size={17} className="text-danger" />
                  <h3 className="text-[14px] font-semibold text-ink">Simulated or not connected</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {simulated.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-secondary">
                      <XCircle size={14} className="mt-0.5 flex-shrink-0 text-danger" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                { icon: MapPin, title: 'Approximate geography', text: 'Sample hazards use an illustrative area around Hitech City–Gachibowli, Hyderabad.' },
                { icon: Database, title: 'Local persistence', text: 'Demo changes persist in this browser only. Reset from the demo menu at any time.' },
                { icon: ShieldCheck, title: 'Safety boundary', text: 'Locations, distances and detection results are approximate and not for real driving decisions.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-xl border border-line bg-surface p-4">
                    <Icon size={17} className="text-muted" />
                    <div className="mt-2 text-[12.5px] font-semibold text-ink">{item.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
            <div>
              <div className="eyebrow">How matching works</div>
              <h2 className="mt-2 text-[clamp(1.5rem,2.8vw,2rem)] font-[720] leading-tight tracking-[-0.03em] text-ink">
                Simple spatial rules, shown transparently.
              </h2>
              <p className="mt-4 text-[13.5px] leading-relaxed text-secondary">
                The demo deliberately uses understandable rules instead of hiding complexity behind an
                opaque service.
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { icon: Database, title: 'Observation grouping', text: 'A new observation within 60 m of an existing hazard of the same type is attached to that hazard.' },
                  { icon: GitBranch, title: 'Hazard lifecycle', text: 'Reported → verified → under repair → repaired, with rejected and inactive states available to admins.' },
                  { icon: Route, title: 'Route corridor matching', text: 'Route warnings use a 60 m corridor around each route segment, then sort matches by approximate distance from the start.' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex gap-3 rounded-lg border border-line bg-surface-soft p-3.5">
                      <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-surface text-brand shadow-sm">
                        <Icon size={15} />
                      </div>
                      <div>
                        <div className="text-[12.5px] font-semibold text-ink">{item.title}</div>
                        <div className="mt-1 text-[11.5px] leading-relaxed text-muted">{item.text}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="eyebrow">Technology</div>
              <h2 className="mt-2 text-[clamp(1.5rem,2.8vw,2rem)] font-[720] leading-tight tracking-[-0.03em] text-ink">
                Frontend prototype, documented backend boundary.
              </h2>
              <div className="mt-4 space-y-2.5 text-[13px] text-secondary">
                <p>
                  The current application is built with React, Vite, React Router, Tailwind CSS, Leaflet and
                  Recharts. Data is held in a reactive demo provider backed by local storage.
                </p>
                <p>
                  Proposed integration points cover authentication, hazard observations, route analysis and
                  admin actions. A Flask API, YOLO inference, MySQL storage and OSRM routing would be separate
                  services; none are connected here.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {['React + Vite', 'React Router', 'Tailwind CSS', 'Leaflet / OSM', 'Recharts', 'Lucide icons'].map((tech) => (
                  <div key={tech} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-[11.5px] font-medium text-soft">
                    <Server size={13} className="text-faint" />
                    {tech}
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-line bg-surface-soft p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Demo credentials</div>
                <div className="mt-2.5 grid gap-2 text-[11.5px]">
                  <div className="flex items-center justify-between rounded-md bg-surface px-3 py-2">
                    <span className="text-muted">Driver</span>
                    <span className="mono text-ink">driver@example.com</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-surface px-3 py-2">
                    <span className="text-muted">Admin</span>
                    <span className="mono text-ink">admin@example.com</span>
                  </div>
                </div>
                <p className="mt-2 text-[10.5px] text-muted">
                  Use the labelled demo buttons on the sign-in page. These are prototype accounts only.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}



