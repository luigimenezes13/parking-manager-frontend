import { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { toast } from 'sonner';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import type { ActivityEvent } from '@/domain/activity';
import { Button } from '@/ui/button';
import { apiPost } from '@/infra/http/api-client';

interface ActivityRowActionsProps {
  event: ActivityEvent;
}

export function ActivityRowActions({ event }: ActivityRowActionsProps) {
  const [busy, setBusy] = useState(false);

  if (!event.sessionId) {
    return null;
  }

  const sessionId = event.sessionId;
  const runForceFinish = async () => {
    setBusy(true);
    try {
      await apiPost(`/parking-sessions/${sessionId}/force-finish`, {});
      toast.success('Sessão finalizada');
    } catch (error) {
      toast.error('Falha ao finalizar sessão', {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  const runForcePlate = async () => {
    const plate = window.prompt('Informe a placa para associar à sessão (formato Mercosul)');
    if (!plate) return;
    setBusy(true);
    try {
      await apiPost(`/parking-sessions/${sessionId}/force-plate`, { plate });
      toast.success(`Placa ${plate} associada à sessão`);
    } catch (error) {
      toast.error('Falha ao associar placa', {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={busy}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-50 min-w-[180px] rounded-md border border-[var(--color-border)] bg-white p-1 shadow-md"
      >
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            void runForceFinish();
          }}
          className="cursor-pointer rounded px-2 py-1.5 text-sm hover:bg-[var(--color-surface-secondary)]"
        >
          Forçar finalização
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            void runForcePlate();
          }}
          className="cursor-pointer rounded px-2 py-1.5 text-sm hover:bg-[var(--color-surface-secondary)]"
        >
          Associar placa…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
