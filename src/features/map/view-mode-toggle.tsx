import { LayoutGrid, Map } from 'lucide-react';

import { ToggleGroup, ToggleGroupItem } from '@/ui/toggle-group';

export type ViewMode = 'map' | 'list';

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}

export function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next === 'map' || next === 'list') onChange(next);
      }}
      aria-label="Modo de visualização"
    >
      <ToggleGroupItem value="map" aria-label="Mapa">
        <Map className="h-4 w-4" />
        Mapa
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="Lista">
        <LayoutGrid className="h-4 w-4" />
        Lista
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
