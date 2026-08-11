import React from 'react';
import { Checkbox } from '@/components/ui/Checkbox';

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

interface ChecklistProps {
  items: ChecklistItem[];
  onToggle: (id: string, checked: boolean) => void;
  title?: string;
}

export const Checklist: React.FC<ChecklistProps> = ({ items, onToggle, title }) => {
  const completedCount = items.filter((i) => i.checked).length;
  const allDone = completedCount === items.length;

  return (
    <div className="checklist">
      {title && (
        <div className="checklist-header">
          <h4 className="checklist-title">{title}</h4>
          <span className={`checklist-progress ${allDone ? 'checklist-done' : ''}`}>
            {completedCount}/{items.length}
          </span>
        </div>
      )}
      <ul className="checklist-items" role="list">
        {items.map((item) => (
          <li key={item.id} className="checklist-item">
            <Checkbox
              id={`check-${item.id}`}
              label={item.label}
              checked={item.checked}
              onChange={(e) => onToggle(item.id, e.target.checked)}
            />
          </li>
        ))}
      </ul>
      {allDone && (
        <p className="checklist-complete" role="status">
          ✅ All items verified — you're ready to apply!
        </p>
      )}
    </div>
  );
};
