import { type ChangeEvent } from 'react';

import { ACTIVITY_TYPES, ACTIVITY_TYPE_LABELS, type ActivityType } from '@/domain/activity';
import { Card, CardContent } from '@/ui/card';
import { Input } from '@/ui/input';
import { cn } from '@/ui/utils';

export interface ActivityFilterState {
  from: string;
  to: string;
  types: ActivityType[];
  plate: string;
}

interface ActivityFiltersProps {
  value: ActivityFilterState;
  onChange: (value: ActivityFilterState) => void;
}

export function ActivityFilters({ value, onChange }: ActivityFiltersProps) {
  const toggleType = (type: ActivityType): void => {
    const set = new Set(value.types);
    if (set.has(type)) set.delete(type);
    else set.add(type);
    onChange({ ...value, types: Array.from(set) });
  };

  const onTextChange = (field: 'from' | 'to' | 'plate') =>
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({ ...value, [field]: event.target.value });
    };

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-text-secondary)]">
            De
            <Input
              type="datetime-local"
              value={value.from}
              onChange={onTextChange('from')}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-text-secondary)]">
            Até
            <Input type="datetime-local" value={value.to} onChange={onTextChange('to')} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-text-secondary)]">
            Placa
            <Input
              type="text"
              placeholder="ABC1D23"
              value={value.plate}
              onChange={onTextChange('plate')}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ACTIVITY_TYPES.map((type) => {
            const active = value.types.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)]',
                )}
              >
                {ACTIVITY_TYPE_LABELS[type]}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
