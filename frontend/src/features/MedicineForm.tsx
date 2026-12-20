import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import type { FamilyMember, Medicine, MedicineInput } from '../entities/types';
import { validateMedicine } from '../entities/validation';
import type { FormErrors } from '../entities/validation';

import useAsyncAction from '../shared/ui/useAsyncAction';

type Props = {
  medicine: Medicine | null;
  family: FamilyMember[];
  initialMemberId: number;
  onClose: () => void;
  onSave: (values: MedicineInput, id?: number) => Promise<void>;
};

export default function MedicineForm({ medicine, family, initialMemberId, onClose, onSave }: Props) {
  const [values, setValues] = useState<MedicineInput>({
    memberId: medicine?.memberId ?? initialMemberId,
    name: medicine?.name ?? '', dose: medicine?.dose ?? '',
    time: medicine?.time ?? '', note: medicine?.note ?? '', taken: medicine?.taken ?? false,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const { busy, error, run } = useAsyncAction('Не удалось сохранить запись. Проверьте соединение и попробуйте ещё раз.');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const cleaned = { ...values, name: values.name.trim(), dose: values.dose.trim(), note: values.note.trim() };
    const nextErrors = validateMedicine(cleaned, family);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (await run(() => onSave(cleaned, medicine?.id))) onClose();
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="medicine-form-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="medicine-form-title">{medicine ? 'Редактировать приём' : 'Добавить приём'}</DialogTitle>
        <DialogContent className="form-fields">
          {error && <Alert severity="error">{error}</Alert>}
          <TextField disabled={busy} autoFocus required label="Название препарата" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} error={!!errors.name} helperText={errors.name} fullWidth />
          <TextField disabled={busy} required select label="Для кого" value={values.memberId} onChange={(event) => setValues({ ...values, memberId: Number(event.target.value) })} error={!!errors.memberId} helperText={errors.memberId} fullWidth>
            <MenuItem value={0}>Выберите человека</MenuItem>
            {family.map((member) => <MenuItem key={member.id} value={member.id}>{member.name}</MenuItem>)}
          </TextField>
          <TextField disabled={busy} required label="Дозировка" value={values.dose} onChange={(event) => setValues({ ...values, dose: event.target.value })} error={!!errors.dose} helperText={errors.dose} fullWidth />
          <TextField disabled={busy} required label="Время приёма" placeholder="08:00" value={values.time} onChange={(event) => setValues({ ...values, time: event.target.value })} error={!!errors.time} helperText={errors.time || 'Формат ЧЧ:ММ, например 08:00'} fullWidth />
          <TextField disabled={busy} label="Примечание" multiline minRows={2} value={values.note} onChange={(event) => setValues({ ...values, note: event.target.value })} error={!!errors.note} helperText={errors.note} fullWidth />
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={onClose}>Отмена</Button>
          <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
