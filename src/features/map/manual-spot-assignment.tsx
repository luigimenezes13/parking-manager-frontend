import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { KeyRound } from 'lucide-react';

import type { ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { messageOf } from '@/features/map/error-message';
import { useForceOccupySpot } from '@/features/map/hooks/use-force-occupy-spot';
import {
  isBrazilianLicensePlate,
  normalizeLicensePlate,
} from '@/features/map/license-plate';

interface ManualSpotAssignmentProps {
  spot: ParkingLotMapSpot;
  onAssigned: () => void;
}

export function ManualSpotAssignment({ spot, onAssigned }: ManualSpotAssignmentProps) {
  const [editing, setEditing] = useState(false);
  const [plate, setPlate] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const forceOccupy = useForceOccupySpot();

  const cancel = (): void => {
    setEditing(false);
    setPlate('');
  };

  useEffect(() => {
    if (!editing) return;
    inputRef.current?.focus();
    const cancelOnEscape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      cancel();
    };
    window.addEventListener('keydown', cancelOnEscape, true);
    return () => window.removeEventListener('keydown', cancelOnEscape, true);
  }, [editing]);

  const canConfirm = isBrazilianLicensePlate(plate) && !forceOccupy.isPending;

  const confirm = (event: FormEvent): void => {
    event.preventDefault();
    if (!canConfirm) return;
    forceOccupy.mutate(
      { spotId: spot.id, plate },
      {
        onSuccess: () => {
          toast.success(`Vaga ${spot.code} atribuída a ${plate}`);
          onAssigned();
        },
        onError: (error) =>
          toast.error('Falha ao atribuir a vaga', { description: messageOf(error) }),
      },
    );
  };

  if (!editing) {
    return (
      <Button onClick={() => setEditing(true)}>
        <KeyRound className="h-4 w-4" />
        Atribuir vaga manualmente
      </Button>
    );
  }

  return (
    <form onSubmit={confirm} className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]"
      >
        Placa do veículo
      </label>
      <Input
        id={inputId}
        ref={inputRef}
        value={plate}
        onChange={(event) => setPlate(normalizeLicensePlate(event.target.value))}
        placeholder="ABC1D23"
        maxLength={7}
        autoComplete="off"
        spellCheck={false}
        disabled={forceOccupy.isPending}
        className="font-mono font-semibold uppercase tracking-tight"
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" className="flex-1" disabled={!canConfirm}>
          {forceOccupy.isPending ? 'Atribuindo…' : 'Confirmar'}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          disabled={forceOccupy.isPending}
          onClick={cancel}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
