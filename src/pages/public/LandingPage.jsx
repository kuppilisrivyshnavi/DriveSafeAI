import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Database,
  Map,
  MapPin,
  Radar,
  Route,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import PublicHeader from '../../components/public/PublicHeader';
import PublicFooter from '../../components/public/PublicFooter';
import DemoWalkthrough from '../../components/public/DemoWalkthrough';
import { hazardTypes } from '../../data/mockHazards';

export default function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const target = document.querySelector(location.hash);
    if (target) {
      const timer = setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.hash]);

  return (
    <div className="public-shell">
      <PublicHeader />

      <main>
        <section className="hero">
          <div className="public-wrap">
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="eyebrow">
                  <Radar size={13} />
                  Road intelligence · shared hazard warnings
                </div>
                <h1 className="mt-4">
                  See road hazards sooner.
                  <br />
                  Make every journey safer.
                </h1>
                <p className="hero-lede">
                  DriveSafe AI helps drivers identify visible road defects, share observations in a common
                  hazard record, and receive location-aware warnings about reported hazards along their route.
                </p>

                <div className="hero-actions">
                  <Link to="/signup" className="btn btn-primary btn-lg">
                    Get started <ArrowRight size={17} />
                  </Link>
                  <a href="#how-it-works" className="btn btn-secondary btn-lg">
                    Explore how it works
                  </a>
                </div>

                <div className="hero-meta">
                  <div className="hero-meta-item"><Camera size={14} /> Webcam or recorded road video</div>
                  <div className="hero-meta-item"><Database size={14} /> Shared hazard records</div>
                  <div className="hero-meta-item"><Route size={14} /> Route-aware warnings</div>
                </div>
              </div>

              <div className="hero-visual" aria-label="Illustration of a route with shared road hazard warnings">
                <div className="hero-map-card">
                  <div className="hero-map-top">
                    <span className="h-2 w-2 rounded-full bg-[#ef9a9a]" />
                    <span className="h-2 w-2 rounded-full bg-[#f0c37c]" />
                    <span className="h-2 w-2 rounded-full bg-[#9ad4b8]" />
                    <span className="ml-2 text-[11.5px] font-semibold text-soft">
                      Demo route · Hitech City → Gachibowli
                    </span>
                    <span className="ml-auto badge badge-pending">Sample</span>
                  </div>
                  <div className="hero-map-body">
                    <svg className="hero-route-svg" viewBox="0 0 520 300" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d="M52 252 C110 240 128 172 188 166 S286 196 322 140 S430 88 472 54"
                        fill="none"
                        stroke="rgba(255,255,255,0.95)"
                        strokeWidth="13"
                        strokeLinecap="round"
                      />
                      <path
                        d="M52 252 C110 240 128 172 188 166 S286 196 322 140 S430 88 472 54"
                        fill="none"
                        stroke="var(--brand-blue)"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <circle cx="52" cy="252" r="9" fill="var(--brand-navy)" stroke="#fff" strokeWidth="3" />
                      <circle cx="472" cy="54" r="9" fill="var(--brand-navy)" stroke="#fff" strokeWidth="3" />
                    </svg>

                    <div className="hero-pin" style={{ left: '34%', top: '46%', background: '#d98a19' }}>
                      <AlertTriangle size={15} />
                    </div>
                    <div className="hero-pin" style={{ left: '58%', top: '31%', background: '#7c5cd6' }}>
                      <Waves size={15} />
                    </div>
                    <div className="hero-pin" style={{ left: '80%', top: '16%', background: '#d64545' }}>
                      <AlertTriangle size={15} />
                    </div>

                    <div className="hero-float-card hero-warning-card">
                      <div className="flex items-start gap-2.5">
                        <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-warn-soft text-warn">
                          <AlertTriangle size={15} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase tracking-wide text-warn">Pothole ahead</div>
                          <div className="mt-0.5 text-[14px] font-bold text-ink tabular">approximately 480 m</div>
                          <div className="mt-1 text-[10.5px] text-muted">On your selected route · reported by another driver</div>
                        </div>
                      </div>
                    </div>

                    <div className="hero-float-card hero-live-card">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface-tint text-soft">
                          <Camera size={13} />
                        </span>
                        <div>
                          <div className="text-[10.5px] font-semibold text-ink">Detection observation</div>
                          <div className="text-[9.5px] text-muted">Webcam · 0.91 confidence</div>
                        </div>
                        <span className="ml-auto badge badge-simulated">Sim</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section" id="problem">
          <div className="public-wrap grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <div className="eyebrow">The problem</div>
              <h2 className="mt-2 text-[clamp(1.55rem,3vw,2.1rem)] font-[720] leading-[1.15] tracking-[-0.035em] text-ink">
                Road defects are hard to anticipate until you are already on top of them.
              </h2>
              <p className="mt-4 max-w-[520px] text-[14px] leading-relaxed text-secondary">
                Potholes and surface cracks often appear suddenly, especially on unfamiliar roads. Drivers
                may see a defect but have no simple way to share that observation with the next vehicle.
                DriveSafe AI explores a practical loop: observe, record, verify, and warn.
              </p>
              <div className="mt-5 space-y-2.5">
                {[
                  'A visible defect can be captured from a webcam or recorded video.',
                  'Repeated frames of one defect should confirm a hazard, not create duplicates.',
                  'A later driver should see only hazards relevant to the selected route.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-soft">
                    <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0 text-ok" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="text-[12.5px] font-semibold text-ink">Supported pavement defect classes</div>
                <span className="badge badge-neutral">Prototype scope</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {hazardTypes.map((type) => (
                  <div key={type.value} className="rounded-lg border border-line bg-surface-soft p-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: type.color }} />
                      <span className="text-[12.5px] font-semibold text-ink">{type.label}</span>
                    </div>
                    <div className="mt-1 text-[10.5px] text-muted">
                      {type.value === 'pothole' && 'Depressed area in the pavement'}
                      {type.value === 'longitudinal_crack' && 'Crack running parallel to travel'}
                      {type.value === 'transverse_crack' && 'Crack running across the carriageway'}
                      {type.value === 'alligator_crack' && 'Interconnected fatigue cracking'}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10.5px] leading-relaxed text-muted">
                Other obstructions are only shown if they are explicitly supported by the model or clearly
                labelled as manual demo reports.
              </p>
            </div>
          </div>
        </section>

        <section className="public-section alt" id="how-it-works">
          <div className="public-wrap">
            <div className="section-head">
              <div className="eyebrow">How it works</div>
              <h2>Three steps from one observation to another driver&apos;s warning.</h2>
              <p>
                DriveSafe AI separates the vehicle that discovers a hazard from the vehicle that receives a
                warning later. That is the core idea of the prototype.
              </p>
            </div>

            <div className="step-grid">
              {[
                {
                  num: '01',
                  title: 'Detect',
                  icon: Camera,
                  text: 'A laptop webcam or recorded road video is processed by a detector. Each result includes the class, confidence, bounding box and timestamp.',
                },
                {
                  num: '02',
                  title: 'Share',
                  icon: Database,
                  text: 'The observation is submitted with an approximate device location. The backend checks for a nearby match and confirms or creates a shared hazard.',
                },
                {
                  num: '03',
                  title: 'Warn',
                  icon: Route,
                  text: 'Another driver plans a journey. Active hazards matched to the route geometry appear as ordered, distance-ahead warnings.',
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.num} className="step-card">
                    <div className="flex items-center justify-between">
                      <div className="feature-icon mb-0"><Icon size={19} /></div>
                      <span className="step-num">Step {step.num}</span>
                    </div>
                    <h3 className="mt-4 text-[17px] font-semibold text-ink">{step.title}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-secondary">{step.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section" id="features">
          <div className="public-wrap">
            <div className="section-head">
              <div className="eyebrow">Product features</div>
              <h2>A focused toolset for road observations and warnings.</h2>
              <p>Everything in the prototype supports the same workflow — no decorative dashboard metrics.</p>
            </div>

            <div className="feature-grid">
              {[
                {
                  icon: Radar,
                  title: 'AI-assisted road hazard detection',
                  text: 'A detector processes visible pavement defects from a webcam or recorded video. Model integration is a separate backend step.',
                },
                {
                  icon: Database,
                  title: 'Shared hazard reporting',
                  text: 'Observations are grouped into hazard records so multiple frames and multiple drivers do not create duplicate hazards.',
                },
                {
                  icon: Map,
                  title: 'Geo-spatial hazard map',
                  text: 'Explore reported hazards by type and status on an interactive OpenStreetMap view. Positions are approximate.',
                },
                {
                  icon: Route,
                  title: 'Route-aware advance warnings',
                  text: 'Hazards are matched against selected route geometry, then ordered by approximate distance ahead.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Admin verification and repair status',
                  text: 'Administrators verify, reject, mark under repair or repaired. Closed hazards are excluded from active route warnings.',
                },
                {
                  icon: Compass,
                  title: 'Clear demo workflow',
                  text: 'A single local demo store supports the complete two-vehicle scenario without Flask, YOLO, MySQL or OSRM running.',
                },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="feature-card hover-lift">
                    <div className="feature-icon"><Icon size={19} /></div>
                    <h3 className="text-[14.5px] font-semibold text-ink">{feature.title}</h3>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">{feature.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="public-section alt" id="workflow">
          <div className="public-wrap">
            <div className="section-head">
              <div className="eyebrow">Two-vehicle workflow</div>
              <h2>Vehicle A discovers. The shared record remembers. Vehicle B is warned.</h2>
              <p>
                Warnings do not require the second vehicle to run AI detection. It only needs the shared
                hazard record and a route.
              </p>
            </div>

            <div className="workflow-grid">
              <div className="workflow-node">
                <div className="flex items-center justify-between">
                  <span className="badge badge-info">Vehicle A</span>
                  <Camera size={17} className="text-muted" />
                </div>
                <div className="mt-3 workflow-title">Observes a pothole</div>
                <p className="workflow-text">
                  The driver starts a session, the detector identifies a visible defect, and the observation
                  is submitted with an approximate location and GPS accuracy.
                </p>
                <div className="mt-3 rounded-md bg-surface-soft px-3 py-2 text-[11px] text-muted">
                  Result: new hazard <span className="mono text-ink">H-0011</span>
                </div>
              </div>

              <div className="workflow-node server">
                <div className="flex items-center justify-between">
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#dce7f2' }}>Shared database</span>
                  <Database size={17} className="text-[#8fa8c1]" />
                </div>
                <div className="mt-3 workflow-title">Groups and stores observations</div>
                <p className="workflow-text">
                  A second observation near the same defect confirms the existing hazard. Observation count
                  increases while the hazard count stays the same.
                </p>
                <div className="mt-3 rounded-md bg-white/[0.06] px-3 py-2 text-[11px] text-[#a9bed3]">
                  Status: active · 2 observations
                </div>
              </div>

              <div className="workflow-node">
                <div className="flex items-center justify-between">
                  <span className="badge badge-success">Vehicle B</span>
                  <Route size={17} className="text-muted" />
                </div>
                <div className="mt-3 workflow-title">Receives an advance warning</div>
                <p className="workflow-text">
                  A driver selects a route later. The same stored hazard is matched to that route and shown
                  with an approximate distance ahead.
                </p>
                <div className="mt-3 rounded-md bg-warn-soft px-3 py-2 text-[11px] text-warn-ink">
                  “Pothole ahead — approximately 480 m”
                </div>
              </div>
            </div>

            <div className="mt-6">
              <DemoWalkthrough />
            </div>
          </div>
        </section>

        <section className="public-section" id="preview">
          <div className="public-wrap">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
              <div>
                <div className="eyebrow">Product preview</div>
                <h2 className="mt-2 text-[clamp(1.55rem,3vw,2.1rem)] font-[720] leading-[1.15] tracking-[-0.035em] text-ink">
                  One driver view for observing, planning and reviewing.
                </h2>
                <p className="mt-4 text-[14px] leading-relaxed text-secondary">
                  The driver workspace starts with a status overview, then opens into live detection, an
                  exploration hazard map, and a separate route planner. Admin tools use the same design system
                  with denser operational tables.
                </p>
                <div className="mt-6 space-y-3">
                  {[
                    { icon: MapPin, text: 'Hazard Map explores all reported hazards in an area.' },
                    { icon: Route, text: 'Route Planner answers a different question: what affects my journey?' },
                    { icon: ShieldCheck, text: 'Admin status changes immediately affect route warnings.' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.text} className="flex items-center gap-3 text-[12.5px] text-soft">
                        <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-surface-tint text-soft">
                          <Icon size={15} />
                        </span>
                        {item.text}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="preview-frame">
                <div className="preview-bar">
                  <span className="preview-dot red" />
                  <span className="preview-dot amber" />
                  <span className="preview-dot green" />
                  <span className="ml-2 text-[10.5px] font-medium text-muted">DriveSafe AI · Route Planner</span>
                  <span className="ml-auto badge badge-pending">Demo data</span>
                </div>
                <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
                  <div className="border-b border-line p-4 md:border-b-0 md:border-r">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Route summary</div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-[26px] font-bold tracking-tight text-ink tabular">4.8</span>
                      <span className="text-[12px] text-muted">km</span>
                      <span className="ml-auto text-[12px] text-muted">~13 min</span>
                    </div>
                    <div className="mt-1 text-[11px] text-muted">Hitech City Metro → Gachibowli Stadium</div>

                    <div className="mt-4 border-t border-line pt-3">
                      <div className="mb-2 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-ink">Warnings ahead</span>
                        <span className="text-muted">2 active</span>
                      </div>
                      <div className="space-y-2">
                        <div className="rounded-lg border border-line bg-surface-soft p-2.5">
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-ink">
                            <span className="h-2 w-2 rounded-full bg-warn" /> Pothole
                            <span className="ml-auto tabular text-muted">480 m</span>
                          </div>
                        </div>
                        <div className="rounded-lg border border-line bg-surface-soft p-2.5">
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-ink">
                            <span className="h-2 w-2 rounded-full bg-repair" /> Alligator crack
                            <span className="ml-auto tabular text-muted">2.4 km</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-[10px] leading-relaxed text-faint">
                      Hazard locations and distances are approximate. Repaired and inactive hazards are excluded from warnings.
                    </div>
                  </div>
                  <div className="relative min-h-[260px] bg-map p-3">
                    <div className="preview-map-grid h-full w-full rounded-lg border border-line p-4">
                      <svg viewBox="0 0 320 230" className="h-full w-full" aria-hidden="true">
                        <path d="M36 196 C80 178 92 138 140 128 S216 150 238 98 S280 60 292 38" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
                        <path d="M36 196 C80 178 92 138 140 128 S216 150 238 98 S280 60 292 38" fill="none" stroke="var(--brand-blue)" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="140" cy="128" r="7" fill="#d98a19" stroke="#fff" strokeWidth="2.5" />
                        <circle cx="238" cy="98" r="7" fill="#7c5cd6" stroke="#fff" strokeWidth="2.5" />
                        <circle cx="36" cy="196" r="7" fill="var(--brand-navy)" stroke="#fff" strokeWidth="2.5" />
                        <circle cx="292" cy="38" r="7" fill="var(--brand-navy)" stroke="#fff" strokeWidth="2.5" />
                      </svg>
                    </div>
                    <span className="absolute bottom-5 left-5 rounded-md border border-line bg-surface/95 px-2 py-1 text-[9.5px] font-medium text-muted">
                      Interactive map placeholder in this preview
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="public-section alt" id="safety">
          <div className="public-wrap">
            <div className="safety-banner">
              <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg bg-warn-soft text-warn-ink">
                <AlertTriangle size={19} />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-ink">Safety and accuracy note</h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-secondary">
                  Hazard locations and distances are approximate. Device GPS indicates the vehicle/device
                  position, not the exact centre of a pothole, and a bounding box alone cannot determine exact
                  coordinates. DriveSafe AI does not guarantee detection accuracy, accident prevention or
                  real-time performance. Drive safely and follow road conditions and traffic rules. The app
                  does not replace driver attention.
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-brand px-6 py-8 text-center sm:px-10">
              <div className="mx-auto max-w-[560px]">
                <h2 className="text-[22px] font-[720] tracking-[-0.03em] text-white">
                  Explore the complete prototype
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                  Use a demo driver or admin account to walk through detection, shared hazards, route warnings
                  and repair status updates.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <Link to="/signup" className="btn btn-primary">Create an account</Link>
                  <Link to="/login" className="btn btn-secondary">Use a demo account</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}



