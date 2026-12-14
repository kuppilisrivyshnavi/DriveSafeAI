import React from 'react';
import { ShieldAlert } from 'lucide-react';
import ErrorPage from './ErrorPage';

export default function AccessDeniedPage() {
  return (
    <ErrorPage
      code="403"
      title="This area is not available for your role"
      description="The driver and administrator workspaces are separate. Sign in with the matching demo account, or return to your current workspace."
      icon={ShieldAlert}
      tone="warn"
    />
  );
}
