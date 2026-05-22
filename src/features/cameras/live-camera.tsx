import { CircleDot, Radio, VideoOff, Wifi } from 'lucide-react';

import type { Camera } from '@/domain/camera';
import { Badge } from '@/ui/badge';
import { Card, CardContent } from '@/ui/card';
import { HlsPlayer } from '@/features/cameras/hls-player';
import { formatTime } from '@/lib/date';

interface LiveCameraProps {
  camera: Camera | null;
}

export function LiveCamera({ camera }: LiveCameraProps) {
  if (!camera) {
    return (
      <Card>
        <CardContent className="flex h-72 items-center justify-center text-sm text-[var(--color-text-tertiary)]">
          Selecione uma câmera para visualizar o stream
        </CardContent>
      </Card>
    );
  }

  if (camera.status !== 'ONLINE') {
    return (
      <Card>
        <CardContent className="flex h-72 flex-col items-center justify-center gap-2 text-sm text-[var(--color-text-tertiary)]">
          <VideoOff className="h-8 w-8 text-[var(--color-text-quaternary)]" />
          <span className="font-medium text-[var(--color-text-secondary)]">{camera.name}</span>
          <span>
            {camera.status === 'OFFLINE'
              ? 'Câmera offline — sem stream disponível'
              : 'Câmera ainda não enviou heartbeat'}
          </span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="relative">
        <HlsPlayer src={camera.streamUrl} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/40" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <Badge variant="destructive" className="gap-1.5">
            <CircleDot className="h-3 w-3 animate-pulse" /> AO VIVO
          </Badge>
          <Badge variant="outline" className="border-white/30 bg-white/15 text-white backdrop-blur">
            <Wifi className="h-3 w-3" /> {camera.name}
          </Badge>
        </div>

        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between rounded-lg bg-black/55 px-3 py-2 text-white backdrop-blur">
            <div className="flex items-center gap-2 text-xs">
              <Radio className="h-3.5 w-3.5 text-emerald-300" />
              <span className="font-medium uppercase tracking-wider">LPR Ativo</span>
            </div>
            <div className="text-xs text-white/70">
              {camera.lastSeenAt
                ? `Último heartbeat ${formatTime(camera.lastSeenAt)}`
                : 'Aguardando heartbeat…'}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
