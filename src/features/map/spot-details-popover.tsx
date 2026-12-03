import { useEffect, useState } from 'react';
import { Calendar, Car, ClipboardList, Clock4, KeyRound, ParkingCircle, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import type { ParkingLotMapActiveSession, ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Popover, PopoverAnchor, PopoverContent } from '@/ui/popover';
import { Separator } from '@/ui/separator';
import { formatDuration, formatTime } from '@/lib/date';
import { useGateways } from '@/infra/di/gateways-provider';
import { ManualSpotAssignment } from '@/features/map/manual-spot-assignment';
import { messageOf } from '@/features/map/error-message';
import {
  useUpdateDriverInfo,
  useUpdateVehicleAppearance,
} from '@/features/map/hooks/use-spot-editing';

interface SpotDetailsPopoverProps {
  spot: ParkingLotMapSpot | null;
  anchor: HTMLElement | SVGElement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SpotDetailsPopover({ spot, anchor, open, onOpenChange }: SpotDetailsPopoverProps) {
  return (
    <Popover open={open && spot !== null} onOpenChange={onOpenChange}>
      <PopoverAnchor virtualRef={anchor ? { current: anchor } : undefined} />
      {spot ? (
        <PopoverContent align="center" className="max-h-[70vh] overflow-y-auto">
          <SpotBody spot={spot} onClose={() => onOpenChange(false)} />
        </PopoverContent>
      ) : null}
    </Popover>
  );
}

function SpotBody({ spot, onClose }: { spot: ParkingLotMapSpot; onClose: () => void }) {
  const occupied = spot.status === 'OCCUPIED';
  const session = spot.activeSession;
  const { parkingSession } = useGateways();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [releasing, setReleasing] = useState(false);

  const releaseSpot = async () => {
    if (!session) return;
    setReleasing(true);
    try {
      await parkingSession.forceFinish(session.sessionId);
      await queryClient.invalidateQueries({ queryKey: ['parking-map'], exact: false });
      void queryClient.invalidateQueries({ queryKey: ['activity-events'], exact: false });
      toast.success(`Vaga ${spot.code} liberada`);
      onClose();
    } catch (error) {
      toast.error('Falha ao liberar a vaga', { description: messageOf(error) });
    } finally {
      setReleasing(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <header className="flex items-center gap-2.5 pr-8">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent)] text-sm font-bold text-[var(--color-primary)]">
          {spot.code}
        </span>
        <div className="flex min-w-0 flex-col">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
            Vaga {spot.code}
          </h2>
          <p className="truncate text-[11px] text-[var(--color-text-tertiary)]">
            Fileira {spot.row} • Coluna {spot.column} •{' '}
            {spot.isCovered ? 'Coberta' : 'Descoberta'}
          </p>
        </div>
        <StatusBadge status={spot.status} />
      </header>

      {occupied && session ? (
        <>
          <VehicleFields session={session} />
          <DriverFields session={session} onAssign={() => { onClose(); navigate('/drivers'); }} />

          <Section title="Sessão" icon={Clock4}>
            <DataRow label="Entrada" value={formatTime(session.entryAt)} icon={Calendar} />
            <DataRow label="Permanência" value={formatDuration(session.durationMinutes)} />
          </Section>
        </>
      ) : (
        <div className="flex flex-col items-center gap-1.5 rounded-lg bg-[var(--color-surface-secondary)] py-5 text-center">
          <ParkingCircle className="h-7 w-7 text-[var(--color-status-available)]" />
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            Vaga {spot.status === 'RESERVED' ? 'reservada' : 'disponível'}
          </p>
          <p className="text-[11px] text-[var(--color-text-tertiary)]">
            Aguardando próxima detecção da câmera
          </p>
        </div>
      )}

      <Separator />

      <div className="flex flex-col gap-2">
        {occupied && session ? (
          <Button variant="destructive" disabled={releasing} onClick={() => void releaseSpot()}>
            <KeyRound className="h-4 w-4" />
            {releasing ? 'Liberando…' : 'Liberar vaga manualmente'}
          </Button>
        ) : null}
        {spot.status === 'FREE' ? <ManualSpotAssignment spot={spot} onAssigned={onClose} /> : null}
        <Button
          variant="outline"
          onClick={() => {
            onClose();
            navigate(`/activity?spotId=${spot.id}&spotCode=${encodeURIComponent(spot.code)}`);
          }}
        >
          <ClipboardList className="h-4 w-4" /> Ver histórico
        </Button>
      </div>
    </div>
  );
}

function VehicleFields({ session }: { session: ParkingLotMapActiveSession }) {
  const [model, setModel] = useState(session.vehicleModel ?? '');
  const [color, setColor] = useState(session.vehicleColor ?? '');
  const updateAppearance = useUpdateVehicleAppearance();

  useEffect(() => {
    setModel(session.vehicleModel ?? '');
    setColor(session.vehicleColor ?? '');
  }, [session.vehicleModel, session.vehicleColor]);

  const changed =
    model.trim() !== (session.vehicleModel ?? '') || color.trim() !== (session.vehicleColor ?? '');

  const save = (): void => {
    if (!session.vehicleId) return;
    updateAppearance.mutate(
      {
        vehicleId: session.vehicleId,
        brand: null,
        model: emptyToNull(model),
        color: emptyToNull(color),
      },
      {
        onSuccess: () => toast.success('Dados do veículo salvos'),
        onError: (error) =>
          toast.error('Falha ao salvar o veículo', { description: messageOf(error) }),
      },
    );
  };

  return (
    <Section title="Veículo" icon={Car}>
      <DataRow label="Placa" value={session.vehicleLicensePlate ?? '—'} mono />
      <EditableField label="Modelo" value={model} onChange={setModel} placeholder="Ex.: Tucson" />
      <EditableField label="Cor" value={color} onChange={setColor} placeholder="Ex.: prata" />
      {changed ? (
        <Button size="sm" disabled={updateAppearance.isPending} onClick={save}>
          {updateAppearance.isPending ? 'Salvando…' : 'Salvar veículo'}
        </Button>
      ) : null}
    </Section>
  );
}

function DriverFields({
  session,
  onAssign,
}: {
  session: ParkingLotMapActiveSession;
  onAssign: () => void;
}) {
  const [phone, setPhone] = useState(session.driverPhone ?? '');
  const updateDriver = useUpdateDriverInfo();

  useEffect(() => {
    setPhone(session.driverPhone ?? '');
  }, [session.driverPhone]);

  if (!session.driverId || !session.driverName) {
    return (
      <Section title="Motorista" icon={UserRound}>
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="text-[var(--color-text-tertiary)]">Sem motorista cadastrado</span>
          <button
            type="button"
            onClick={onAssign}
            className="shrink-0 text-[13px] font-semibold text-[var(--color-primary)] hover:underline"
          >
            Atribuir
          </button>
        </div>
      </Section>
    );
  }

  const driverId = session.driverId;
  const changed = phone.trim() !== (session.driverPhone ?? '');

  const save = (): void => {
    if (phone.trim().length === 0) {
      toast.error('Informe um telefone');
      return;
    }
    updateDriver.mutate(
      {
        driverId,
        name: session.driverName ?? '',
        email: session.driverEmail ?? '',
        phone: phone.trim(),
      },
      {
        onSuccess: () => toast.success('Telefone atualizado'),
        onError: (error) =>
          toast.error('Falha ao salvar o motorista', { description: messageOf(error) }),
      },
    );
  };

  return (
    <Section title="Motorista" icon={UserRound}>
      <DataRow label="Nome" value={session.driverName} />
      <EditableField
        label="Telefone"
        value={phone}
        onChange={setPhone}
        placeholder="11999998888"
      />
      {changed ? (
        <Button size="sm" disabled={updateDriver.isPending} onClick={save}>
          {updateDriver.isPending ? 'Salvando…' : 'Salvar telefone'}
        </Button>
      ) : null}
    </Section>
  );
}

function EditableField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-sm">
      <span className="shrink-0 text-[var(--color-text-tertiary)]">{label}</span>
      <Input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 max-w-[60%] text-right text-[13px]"
      />
    </label>
  );
}

function StatusBadge({ status }: { status: ParkingLotMapSpot['status'] }) {
  if (status === 'OCCUPIED') return <Badge variant="destructive">Ocupada</Badge>;
  if (status === 'RESERVED') return <Badge variant="warning">Reservada</Badge>;
  return <Badge variant="success">Disponível</Badge>;
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Car;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
        <Icon className="h-3.5 w-3.5" />
        {title}
      </div>
      <div className="flex flex-col gap-1.5 rounded-lg border border-[var(--color-border)] p-2.5">
        {children}
      </div>
    </section>
  );
}

function DataRow({
  label,
  value,
  mono,
  icon: Icon,
}: {
  label: string;
  value: string;
  mono?: boolean;
  icon?: typeof Calendar;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="flex items-center gap-1.5 text-[var(--color-text-tertiary)]">
        {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
        {label}
      </span>
      <span
        className={
          mono
            ? 'font-mono text-[13px] font-semibold tracking-tight text-[var(--color-text-primary)]'
            : 'font-medium text-[var(--color-text-primary)]'
        }
      >
        {value}
      </span>
    </div>
  );
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
