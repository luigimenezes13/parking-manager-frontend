import { useState } from 'react';
import {
  Calendar,
  Car,
  ClipboardList,
  Clock4,
  KeyRound,
  ParkingCircle,
  UserRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import type { ParkingLotMapSpot } from '@/domain/parking-lot-map';
import { useGateways } from '@/infra/di/gateways-provider';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { Separator } from '@/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/ui/sheet';
import { formatDuration, formatTime } from '@/lib/date';

interface SpotDetailsModalProps {
  spot: ParkingLotMapSpot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SpotDetailsModal({ spot, open, onOpenChange }: SpotDetailsModalProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
        {spot ? <SpotBody spot={spot} onClose={() => onOpenChange(false)} /> : null}
      </SheetContent>
    </Sheet>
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
      void queryClient.invalidateQueries({ queryKey: ['activity-summary'], exact: false });
      toast.success(`Vaga ${spot.code} liberada`, {
        description: 'A sessão foi finalizada manualmente.',
      });
      onClose();
    } catch (error) {
      toast.error('Falha ao liberar a vaga', {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setReleasing(false);
    }
  };

  const openSpotHistory = () => {
    onClose();
    navigate(`/activity?spotId=${spot.id}&spotCode=${encodeURIComponent(spot.code)}`);
  };

  const goToDriverAssignment = () => {
    onClose();
    navigate('/drivers');
  };

  return (
    <div className="flex flex-col gap-5">
      <SheetHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-accent)] text-base font-bold text-[var(--color-primary)]">
              {spot.code}
            </div>
            <div>
              <SheetTitle className="text-lg">Vaga {spot.code}</SheetTitle>
              <SheetDescription>
                Fileira {spot.row} • Coluna {spot.column} • {spot.isCovered ? 'Coberta' : 'Descoberta'}
              </SheetDescription>
            </div>
          </div>
          <StatusBadge status={spot.status} />
        </div>
      </SheetHeader>

      {occupied && session ? (
        <>
          <Section title="Veículo" icon={Car}>
            <DataRow label="Placa" value={session.vehicleLicensePlate ?? '—'} mono />
            <DataRow label="Modelo" value={session.vehicleModel ?? 'Não informado'} />
            <DataRow label="Cor" value={session.vehicleColor ?? 'Não informada'} />
          </Section>

          <Section title="Motorista" icon={UserRound}>
            {session.driverName ? (
              <>
                <DataRow label="Nome" value={session.driverName} />
                <DataRow label="Telefone" value={session.driverPhone ?? 'Não informado'} />
              </>
            ) : (
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-[var(--color-text-tertiary)]">
                  Veículo sem motorista cadastrado
                </span>
                <button
                  type="button"
                  onClick={goToDriverAssignment}
                  className="shrink-0 text-[13px] font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Atribuir
                </button>
              </div>
            )}
          </Section>

          <Section title="Sessão" icon={Clock4}>
            <DataRow label="Entrada" value={formatTime(session.entryAt)} icon={Calendar} />
            <DataRow label="Permanência" value={formatDuration(session.durationMinutes)} icon={Clock4} />
            <DataRow label="ID Sessão" value={session.sessionId.slice(0, 8)} mono />
          </Section>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-lg bg-[var(--color-surface-secondary)] py-6 text-center">
          <ParkingCircle className="h-8 w-8 text-[var(--color-status-available)]" />
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            Vaga {spot.status === 'RESERVED' ? 'reservada' : 'disponível'}
          </p>
          <p className="text-xs text-[var(--color-text-tertiary)]">
            Aguardando próxima detecção da câmera
          </p>
        </div>
      )}

      <Separator />

      <div className="flex flex-col gap-2 sm:flex-row">
        {occupied && session ? (
          <Button
            className="w-full"
            variant="destructive"
            disabled={releasing}
            onClick={() => {
              void releaseSpot();
            }}
          >
            <KeyRound className="h-4 w-4" />
            {releasing ? 'Liberando…' : 'Liberar vaga manualmente'}
          </Button>
        ) : null}
        <Button variant="outline" className="w-full" onClick={openSpotHistory}>
          <ClipboardList className="h-4 w-4" /> Ver histórico
        </Button>
      </div>
    </div>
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
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
        <Icon className="h-3.5 w-3.5" />
        {title}
      </div>
      <div className="flex flex-col gap-1.5 rounded-lg border border-[var(--color-border)] bg-white p-3">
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
