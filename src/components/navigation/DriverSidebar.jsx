import React from 'react';
import AppSidebar from './AppSidebar';

export default function DriverSidebar({ open, collapsed, onClose }) {
  return <AppSidebar role="driver" open={open} collapsed={collapsed} onClose={onClose} />;
}
