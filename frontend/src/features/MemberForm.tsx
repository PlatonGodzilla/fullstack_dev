import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import type { FamilyMember, MemberInput } from '../entities/types';
import { validateMember } from '../entities/validation';
import type { FormErrors } from '../entities/validation';

type Props = { member: FamilyMember | null; onClose: () => void; onSave: (values: MemberInput, id?: number) => void };

export default function MemberForm({ member, onClose, onSave }: Props) {
  const [name, setName] = useState(member?.name ?? '');
  const [description, setDescription] = useState(member?.description ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const values = { name: name.trim(), description: description.trim() };
    const nextErrors = validateMember(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSave(values, member?.id);
    onClose();
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="member-form-title">
      <form onSubmit={submit} noValidate>
        <DialogTitle id="member-form-title">{member ? 'Редактировать члена семьи' : 'Добавить члена семьи'}</DialogTitle>
        <DialogContent className="form-fields">
          <TextField autoFocus required label="Имя" value={name} onChange={(event) => setName(event.target.value)} error={!!errors.name} helperText={errors.name} fullWidth />
          <TextField label="Кем приходится" value={description} onChange={(event) => setDescription(event.target.value)} error={!!errors.description} helperText={errors.description || 'Например: мама, папа, бабушка'} fullWidth />
        </DialogContent>
        <DialogActions><Button onClick={onClose}>Отмена</Button><Button type="submit" variant="contained">Сохранить</Button></DialogActions>
      </form>
    </Dialog>
  );
}
