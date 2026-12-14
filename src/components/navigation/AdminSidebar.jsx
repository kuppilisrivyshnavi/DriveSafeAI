import React from 'react';
import AppSidebar from './AppSidebar';

export default function AdminSidebar({ open, collapsed, onClose }) {
  return <AppSidebar role="admin" open={open} collapsed={collapsed} onClose={onClose} />;
}
