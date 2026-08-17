import { useState } from 'react';
import { UserPlus } from 'lucide-react';

import { Button } from '@/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/ui/sheet';
import { DriverForm } from '@/features/drivers/driver-form';

interface AddDriverModalProps {
  onRegistered: (driverId: string) => void;
}

export function AddDriverModal({ onRegistered }: AddDriverModalProps) {
  const [open, setOpen] = useState(false);

  const finishRegistration = (driverId: string): void => {
    setOpen(false);
    onRegistered(driverId);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="w-full sm:w-auto">
          <UserPlus className="h-4 w-4" /> Adicionar novo motorista
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-lg">Adicionar novo motorista</SheetTitle>
          <SheetDescription>
            Preencha os dados para poder atribuir veículos a este motorista
          </SheetDescription>
        </SheetHeader>
        <DriverForm onRegistered={finishRegistration} />
      </SheetContent>
    </Sheet>
  );
}
