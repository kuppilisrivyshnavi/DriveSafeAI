import React from 'react';
import { Compass } from 'lucide-react';
import ErrorPage from './ErrorPage';

export default function NotFoundPage() {
  return (
    <ErrorPage
      code="404"
      title="This road does not appear on the map"
      description="The page you requested does not exist in this prototype. Check the address, or return to a known route."
      icon={Compass}
      tone="brand"
    />
  );
}
