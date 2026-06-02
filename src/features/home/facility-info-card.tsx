import { Building2, Clock4, MapPinned } from 'lucide-react';

import { Badge } from '@/ui/badge';
import { Card, CardContent } from '@/ui/card';
import { Separator } from '@/ui/separator';

interface FacilityInfoCardProps {
  name: string;
  address: string;
  totalCapacity: number;
}

export function FacilityInfoCard({ name, address, totalCapacity }: FacilityInfoCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="relative bg-gradient-brand px-5 py-6 text-white">
        <div className="absolute inset-0 grid-bg opacity-15" aria-hidden />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium tracking-tight text-white backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
              Operação ativa
            </span>
            <h1 className="mt-3 text-xl font-semibold leading-tight tracking-tight text-white">
              {name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
              <MapPinned className="h-3.5 w-3.5" />
              {address}
            </p>
          </div>
          <Badge variant="outline" className="border-white/40 bg-white/10 text-white">
            <Building2 className="h-3 w-3" />
            Parking Manager
          </Badge>
        </div>
      </div>
      <CardContent className="pt-4">
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-[var(--color-text-tertiary)]">
            <Clock4 className="h-4 w-4" />
            <span>24h / 7 dias</span>
          </div>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-[var(--color-text-secondary)]">
            <strong className="font-semibold text-[var(--color-text-primary)]">
              {totalCapacity}
            </strong>{' '}
            vagas no total
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
