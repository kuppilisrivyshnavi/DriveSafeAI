import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={20} />
      </div>
      <div className="empty-title">{title}</div>
      {description && <p className="empty-text">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
