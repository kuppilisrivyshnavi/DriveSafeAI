import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createObservationRecord } from '../../services/hazardService';
import {
  buildDemoSeed,
  clearDemoState,
  loadDemoState,
  saveDemoState,
} from '../../services/demoDataAdapter';

const DemoDataContext = createContext(null);

export function useDemoData() {
  const context = useContext(DemoDataContext);
  if (!context) {
    throw new Error('useDemoData must be used inside DemoDataProvider');
  }
  return context;
}

export default function DemoDataProvider({ children }) {
  const [state, setState] = useState(loadDemoState);
  const [lastChange, setLastChange] = useState(null);

  useEffect(() => {
    saveDemoState(state);
  }, [state]);

  const notify = useCallback((message) => {
    setLastChange({ message, at: Date.now() });
  }, []);

  const observe = useCallback(
    (input, actor) => {
      const next = createObservationRecord(state.hazards, state.observations, input, actor);
      const isExisting = next.observation.match_result === 'existing_hazard_confirmed';
      const alert = {
        alert_id: `ALT-${Date.now()}`,
        alert_type: 'immediate_detection',
        hazard_id: next.observation.hazard_id,
        message: isExisting
          ? `${label(next.observation.hazard_type)} confirmed — existing hazard ${next.observation.hazard_id}`
          : `${label(next.observation.hazard_type)} detected and shared as ${next.observation.hazard_id}`,
        created_at: next.observation.observed_at,
        read: false,
        driver_email: next.observation.driver_email,
      };
      setState((current) => ({
        ...current,
        hazards: next.hazards,
        observations: next.observations,
        alerts: [alert, ...current.alerts],
        lastUpdated: new Date().toISOString(),
      }));
      notify(
        isExisting
          ? `Existing hazard ${next.hazard.hazard_id} confirmed`
          : `New shared hazard ${next.hazard.hazard_id} created`
      );
      return next;
    },
    [state.hazards, state.observations, notify]
  );

  const updateHazard = useCallback(
    (hazardId, updates, note = '') => {
      setState((current) => ({
        ...current,
        hazards: current.hazards.map((hazard) => {
          if (hazard.hazard_id !== hazardId) return hazard;
          const nextStatus = updates.status ?? hazard.status;
          const changed = nextStatus !== hazard.status;
          return {
            ...hazard,
            ...updates,
            timeline: changed
              ? [
                  ...(hazard.timeline || []),
                  {
                    status: nextStatus,
                    at: new Date().toISOString(),
                    note: note || `Status changed to ${nextStatus.replace('_', ' ')} by admin`,
                  },
                ]
              : hazard.timeline,
          };
        }),
        lastUpdated: new Date().toISOString(),
      }));
      notify(`Hazard ${hazardId} updated`);
    },
    [notify]
  );

  const verifyHazard = useCallback(
    (hazardId) => {
      updateHazard(
        hazardId,
        { status: 'active', verification_status: 'verified' },
        'Verified by admin'
      );
    },
    [updateHazard]
  );

  const markUnderRepair = useCallback(
    (hazardId) => {
      updateHazard(
        hazardId,
        { status: 'under_repair', verification_status: 'verified' },
        'Repair work started'
      );
    },
    [updateHazard]
  );

  const markRepaired = useCallback(
    (hazardId) => {
      updateHazard(
        hazardId,
        { status: 'repaired', verification_status: 'verified' },
        'Repair completed'
      );
    },
    [updateHazard]
  );

  const markInactive = useCallback(
    (hazardId, reason = '') => {
      updateHazard(
        hazardId,
        { status: 'inactive' },
        reason || 'Marked inactive after review'
      );
    },
    [updateHazard]
  );

  const reopenHazard = useCallback(
    (hazardId, reason = '') => {
      updateHazard(
        hazardId,
        { status: 'active', verification_status: 'pending' },
        reason || 'Reopened for review'
      );
    },
    [updateHazard]
  );

  const addRouteWarning = useCallback(
    (input) => {
      const exists = state.alerts.some(
        (alert) =>
          alert.alert_type === 'advance_route_warning' &&
          alert.hazard_id === input.hazard_id &&
          alert.driver_email === input.driver_email &&
          !alert.read
      );
      if (exists) return false;
      const alert = {
        alert_id: `ALT-${Date.now()}`,
        alert_type: 'advance_route_warning',
        hazard_id: input.hazard_id,
        message: input.message,
        created_at: new Date().toISOString(),
        read: false,
        driver_email: input.driver_email,
        driver: input.driver,
      };
      setState((current) => {
        const alreadyThere = current.alerts.some(
          (item) =>
            item.alert_type === 'advance_route_warning' &&
            item.hazard_id === alert.hazard_id &&
            item.driver_email === alert.driver_email &&
            !item.read
        );
        if (alreadyThere) return current;
        return { ...current, alerts: [alert, ...current.alerts], lastUpdated: alert.created_at };
      });
      notify('Advance route warning added to Alert History');
      return true;
    },
    [notify, state.alerts]
  );

  const markAlertRead = useCallback((alertId) => {
    setState((current) => ({
      ...current,
      alerts: current.alerts.map((alert) =>
        alert.alert_id === alertId ? { ...alert, read: true } : alert
      ),
    }));
  }, []);

  const markAllAlertsRead = useCallback((email) => {
    setState((current) => ({
      ...current,
      alerts: current.alerts.map((alert) =>
        !email || alert.driver_email === email ? { ...alert, read: true } : alert
      ),
    }));
  }, []);

  const updateUser = useCallback(
    (userId, updates) => {
      setState((current) => ({
        ...current,
        users: current.users.map((user) =>
          user.id === userId ? { ...user, ...updates } : user
        ),
      }));
      notify('User account updated');
    },
    [notify]
  );

  const resetDemo = useCallback(() => {
    clearDemoState();
    setState(buildDemoSeed());
    notify('Demo data reset to seeded sample values');
  }, [notify]);

  const value = useMemo(
    () => ({
      ...state,
      lastChange,
      observe,
      updateHazard,
      verifyHazard,
      markUnderRepair,
      markRepaired,
      markInactive,
      reopenHazard,
      addRouteWarning,
      markAlertRead,
      markAllAlertsRead,
      updateUser,
      resetDemo,
    }),
    [
      state,
      lastChange,
      observe,
      updateHazard,
      verifyHazard,
      markUnderRepair,
      markRepaired,
      markInactive,
      reopenHazard,
      addRouteWarning,
      markAlertRead,
      markAllAlertsRead,
      updateUser,
      resetDemo,
    ]
  );

  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>;
}

function label(type) {
  return String(type)
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
