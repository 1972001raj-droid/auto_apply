import React from 'react';
import type { TimelineEvent } from '@/types/application';
import { Clock } from 'lucide-react';

interface TimelineProps {
  events: TimelineEvent[];
}

export const Timeline: React.FC<TimelineProps> = ({ events }) => {
  if (events.length === 0) {
    return <p className="timeline-empty">No activity yet.</p>;
  }

  return (
    <ol className="timeline" aria-label="Application timeline">
      {[...events].reverse().map((event, i) => (
        <li key={event.id} className={`timeline-item ${i === 0 ? 'timeline-item-latest' : ''}`}>
          <div className="timeline-dot" aria-hidden="true" />
          <div className="timeline-content">
            <p className="timeline-event">{event.event}</p>
            <time
              className="timeline-time"
              dateTime={event.timestamp}
            >
              <Clock size={12} />
              {new Date(event.timestamp).toLocaleString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </time>
          </div>
        </li>
      ))}
    </ol>
  );
};
