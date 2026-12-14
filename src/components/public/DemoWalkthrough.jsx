import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Map, ShieldCheck, Route } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Driver A detects a hazard',
    text: 'Open Live Detection, choose Demo Simulation, and submit the sample pothole observation.',
    icon: Camera,
    to: '/driver/detection',
    action: 'Open detection',
  },
  {
    number: '02',
    title: 'Shared hazard is saved',
    text: 'The observation becomes a shared hazard. A second observation nearby confirms it instead of duplicating it.',
    icon: Map,
    to: '/driver/hazards',
    action: 'Open hazard map',
  },
  {
    number: '03',
    title: 'Driver B plans a route',
    text: 'Use the demo route from Hitech City Metro to Gachibowli Stadium and review the ordered warnings.',
    icon: Route,
    to: '/driver/route-planner',
    action: 'Open route planner',
  },
  {
    number: '04',
    title: 'Admin closes the hazard',
    text: 'Sign in with the admin demo account, mark the hazard repaired, then rerun the route analysis.',
    icon: ShieldCheck,
    to: '/admin/hazards',
    action: 'Open hazard management',
  },
];

export default function DemoWalkthrough({ compact = false }) {
  return (
    <div className={compact ? 'card card-pad' : 'panel p-5'}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="eyebrow">Evaluator guide</div>
          <h2 className="section-title mt-1">Try the two-driver demo</h2>
          <p className="section-note mt-1 max-w-[560px]">
            Follow the four steps to see a detection become a shared hazard, a route warning, and finally a
            closed record. Driver and admin accounts share the same local demo store.
          </p>
        </div>
        <span className="badge badge-pending">Local demo persistence</span>
      </div>

      <div className={`mt-4 grid gap-3 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-4'}`}>
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.number} className="rounded-lg border border-line bg-surface-soft p-3.5">
              <div className="flex items-center justify-between">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-surface text-brand-strong shadow-sm">
                  <Icon size={15} />
                </div>
                <span className="text-[10px] font-bold tracking-[0.12em] text-faint">{step.number}</span>
              </div>
              <div className="mt-3 text-[12.5px] font-semibold text-ink">{step.title}</div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{step.text}</p>
              <Link to={step.to} className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand no-underline">
                {step.action} <ArrowRight size={12} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

