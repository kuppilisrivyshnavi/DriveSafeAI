import { mockHazards, demoObservations, demoAlerts } from '../data/mockHazards';

export async function getDriverDashboard(userId) {
  const userHazards = mockHazards.filter(h =>
    demoObservations.some(o => o.hazard_id === h.hazard_id && o.driver === 'John Driver')
  );
  const userAlerts = demoAlerts.filter(a => a.driver === 'John Driver' || a.alert_type === 'advance_route_warning');

  const nearbyHazards = mockHazards.filter(h =>
    h.status === 'active' &&
    demoObservations.some(o => o.hazard_id === h.hazard_id)
  );

  return {
    ok: true,
    data: {
      user: {
        id: userId,
        name: 'John Driver',
        email: 'driver@example.com',
      },
      metrics: {
        hazards_observed: userHazards.length,
        confirmations_submitted: demoObservations.filter(o => o.match_result === 'existing_hazard_confirmed').length,
        active_hazards_near_routes: nearbyHazards.length,
        alerts_received: userAlerts.length,
      },
      recentActivity: demoObservations
        .slice(-5)
        .map(o => ({
          time: new Date(o.observed_at).toLocaleTimeString(),
          type: o.hazard_type.replace('_', ' '),
          result: o.match_result.replace('_', ' '),
          status: o.sync_status,
        })),
      nearbyKnownHazards: nearbyHazards.slice(0, 3).map(h => ({
        hazard_id: h.hazard_id,
        type: h.hazard_type.replace('_', ' '),
        status: h.status,
        distance: `${Math.round(Math.random() * 500)}m`,
        location: `${h.latitude.toFixed(4)}, ${h.longitude.toFixed(4)}`,
      })),
      backend_status: 'demo',
      camera_status: 'optional',
      location_status: 'simulated',
      gps_accuracy: 'Illustrative',
    },
  };
}

export async function getAdminDashboard() {
  const totalHazards = mockHazards.length;
  const activeHazards = mockHazards.filter(h => h.status === 'active').length;
  const pendingVerification = mockHazards.filter(h => h.verification_status === 'pending').length;
  const underRepair = mockHazards.filter(h => h.status === 'under_repair').length;
  const repaired = mockHazards.filter(h => h.status === 'repaired').length;
  const inactive = mockHazards.filter(h => h.status === 'inactive').length;

  const activeDrivers = [...new Set(demoObservations.map(o => o.driver))].length;

  return {
    ok: true,
    data: {
      stats: {
        total_hazard_records: totalHazards,
        active_hazards: activeHazards,
        pending_verification: pendingVerification,
        under_repair: underRepair,
        repaired: repaired,
        inactive: inactive,
        observations_in_period: demoObservations.length,
        active_drivers_users: activeDrivers,
        alerts_generated: demoAlerts.length,
      },
      recentObservations: demoObservations.slice(-5).map(o => ({
        observation_id: o.observation_id,
        hazard_type: o.hazard_type,
        confidence: o.confidence,
        observed_at: o.observed_at,
        sync_status: o.sync_status,
        driver: o.driver,
      })),
      hazardsAwaitingVerification: mockHazards.filter(h => h.verification_status === 'pending'),
      recentlyRepaired: mockHazards.filter(h => h.status === 'repaired'),
      systemHealth: {
        api: 'not_connected',
        database: 'browser_local_storage',
        detection_service: 'simulated',
      },
    },
  };
}

export async function getDriverAlerts() {
  return { ok: true, data: demoAlerts };
}

export async function markAlertRead(alertId) {
  const alert = demoAlerts.find(a => a.alert_id === alertId);
  if (alert) {
    alert.read = true;
    return { ok: true, data: alert };
  }
  return { ok: false, error: 'Alert not found' };
}

export async function markAllAlertsRead() {
  demoAlerts.forEach(a => a.read = true);
  return { ok: true };
}