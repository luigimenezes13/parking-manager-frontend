import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/ui/button';
import { Card, CardContent } from '@/ui/card';
import { Input } from '@/ui/input';
import { useRegisterDriver } from '@/features/drivers/hooks/use-drivers';

const EMPTY_FORM = { cnh: '', name: '', email: '', phone: '' };

interface DriverFormProps {
  onRegistered: (driverId: string) => void;
}

export function DriverForm({ onRegistered }: DriverFormProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const registerDriver = useRegisterDriver();

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    registerDriver.mutate(
      { cnh: form.cnh.trim(), name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
      {
        onSuccess: (created) => {
          toast.success(`Motorista ${form.name.trim()} cadastrado`);
          setForm(EMPTY_FORM);
          onRegistered(created.id);
        },
        onError: (error) => {
          toast.error('Falha ao cadastrar motorista', {
            description: error instanceof Error ? error.message : undefined,
          });
        },
      },
    );
  };

  const updateField =
    (field: keyof typeof EMPTY_FORM) =>
    (event: React.ChangeEvent<HTMLInputElement>): void => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
    };

  return (
    <Card>
      <CardContent className="py-4">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field label="Nome">
              <Input required value={form.name} onChange={updateField('name')} placeholder="Maria Silva" />
            </Field>
            <Field label="CNH">
              <Input
                required
                maxLength={11}
                value={form.cnh}
                onChange={updateField('cnh')}
                placeholder="12345678901"
              />
            </Field>
            <Field label="E-mail">
              <Input
                required
                type="email"
                value={form.email}
                onChange={updateField('email')}
                placeholder="maria@exemplo.com"
              />
            </Field>
            <Field label="Telefone">
              <Input
                required
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="11999998888"
              />
            </Field>
          </div>
          <Button type="submit" disabled={registerDriver.isPending} className="sm:self-start">
            <UserPlus className="h-4 w-4" />
            {registerDriver.isPending ? 'Cadastrando…' : 'Cadastrar motorista'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-text-secondary)]">
      {label}
      {children}
    </label>
  );
}
