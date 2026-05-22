import { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';

import type { Camera } from '@/domain/camera';
import { Card, CardContent } from '@/ui/card';
import { Skeleton } from '@/ui/skeleton';
import { LiveCamera } from '@/features/cameras/live-camera';
import { CameraStatusList } from '@/features/cameras/camera-status-list';
import { useCameras } from '@/features/cameras/hooks/use-cameras';

export function CamerasScreen() {
  const camerasQuery = useCameras();
  const [activeCameraId, setActiveCameraId] = useState<string | null>(null);

  const activeCamera = useMemo<Camera | null>(() => {
    if (!camerasQuery.data) return null;
    if (activeCameraId) {
      const match = camerasQuery.data.find((c) => c.id === activeCameraId);
      if (match) return match;
    }
    return camerasQuery.data.find((c) => c.status === 'ONLINE') ?? camerasQuery.data[0] ?? null;
  }, [activeCameraId, camerasQuery.data]);

  if (camerasQuery.isLoading) return <CamerasSkeleton />;
  if (camerasQuery.isError || !camerasQuery.data) return <CamerasError />;

  const onlineCount = camerasQuery.data.filter((c) => c.status === 'ONLINE').length;

  return (
    <div className="flex flex-col gap-4">
      <LiveCamera camera={activeCamera} />

      <Card>
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-status-available-soft)] text-[var(--color-status-available)]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[var(--color-text-primary)]">
                Câmeras conectadas
              </div>
              <div className="text-xs text-[var(--color-text-tertiary)]">
                {onlineCount} de {camerasQuery.data.length} online
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          Câmeras instaladas
        </h2>
        <CameraStatusList
          cameras={camerasQuery.data}
          activeId={activeCamera?.id}
          onSelect={(cam) => setActiveCameraId(cam.id)}
        />
      </section>
    </div>
  );
}

function CamerasSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

function CamerasError() {
  return (
    <Card>
      <CardContent className="py-12 text-center">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          Não foi possível carregar as câmeras
        </h2>
      </CardContent>
    </Card>
  );
}
