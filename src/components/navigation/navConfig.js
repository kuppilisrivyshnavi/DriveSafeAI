import {
  Home,
  Radar,
  Map,
  Route,
  History,
  FileText,
  Settings,
  LayoutDashboard,
  ShieldCheck,
  Radio,
  BarChart3,
  Users,
  Download,
  Sliders,
} from 'lucide-react';

export const driverNav = [
  { to: '/driver', label: 'Overview', icon: Home, end: true },
  { to: '/driver/detection', label: 'Live Detection', icon: Radar },
  { to: '/driver/hazards', label: 'Hazard Map', icon: Map },
  { to: '/driver/route-planner', label: 'Route Planner', icon: Route },
  { to: '/driver/alerts', label: 'Alert History', icon: History, alertBadge: true },
  { to: '/driver/reports', label: 'My Reports', icon: FileText },
  { to: '/driver/settings', label: 'Settings', icon: Settings },
];

export const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/hazards', label: 'Hazard Management', icon: ShieldCheck },
  { to: '/admin/monitoring', label: 'Live Monitoring', icon: Radio },
  { to: '/admin/analytics', label: 'Geographic Analytics', icon: BarChart3 },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/reports', label: 'Reports & Exports', icon: Download },
  { to: '/admin/settings', label: 'System Settings', icon: Sliders },
];

export const routeTitles = {
  '/driver': 'Driver Overview',
  '/driver/detection': 'Live Detection',
  '/driver/hazards': 'Hazard Map',
  '/driver/route-planner': 'Route Planner',
  '/driver/alerts': 'Alert History',
  '/driver/reports': 'My Reports',
  '/driver/settings': 'Settings',
  '/admin': 'Admin Overview',
  '/admin/hazards': 'Hazard Management',
  '/admin/monitoring': 'Live Monitoring',
  '/admin/analytics': 'Geographic Analytics',
  '/admin/users': 'User Management',
  '/admin/reports': 'Reports & Exports',
  '/admin/settings': 'System Settings',
};
