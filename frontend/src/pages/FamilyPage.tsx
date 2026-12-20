import { useState } from 'react';
import { Avatar, Button, Paper } from '@mui/material';
import type { FamilyData, FamilyMember, MemberInput } from '../entities/types';
import MemberForm from '../features/MemberForm';
import ConfirmDialog from '../shared/ui/ConfirmDialog';
import EmptyState from '../shared/ui/EmptyState';

type Props = FamilyData & {
  onSave: (values: MemberInput, id?: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  saving: boolean;
  onNotify: (message: string) => void;
};

export default function FamilyPage({ family, medicines, onSave, onDelete, saving, onNotify }: Props) {
  const [editing, setEditing] = useState<FamilyMember | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<FamilyMember | null>(null);
  const hasMedicines = medicines.some((medicine) => medicine.memberId === deleting?.id);

  function openForm(member: FamilyMember | null) {
    setEditing(member);
    setFormOpen(true);
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">Рядом с близкими</p><h1>Моя семья</h1><p>У каждого — своё расписание, у вас — общая картина.</p></div>
        <Button variant="contained" disabled={saving} onClick={() => openForm(null)}>Добавить человека</Button>
      </div>
      {family.length === 0 ? <EmptyState title="В семье пока никого нет">Добавьте первого человека, чтобы составить расписание.</EmptyState> : (
        <div className="family-grid">
          {family.map((member) => {
            const personalMedicines = medicines.filter((medicine) => medicine.memberId === member.id);
            return (
              <Paper key={member.id} className="family-card" variant="outlined">
                <Avatar sx={{ bgcolor: '#e1eee8', color: 'primary.main', width: 52, height: 52 }}>{member.name[0]}</Avatar>
                <h2>{member.name}</h2><p>{member.description}</p>
                <div className="family-count">Принято: {personalMedicines.filter((medicine) => medicine.taken).length} из {personalMedicines.length}</div>
                {personalMedicines.length === 0 ? <p className="muted">Приёмы пока не добавлены.</p> : (
                  <ul>{personalMedicines.slice().sort((a, b) => a.time.localeCompare(b.time)).map((medicine) => <li key={medicine.id}>{medicine.time} · {medicine.name}</li>)}</ul>
                )}
                <div className="card-actions">
                  <Button disabled={saving} onClick={() => openForm(member)} aria-label={`Редактировать: ${member.name}`}>Изменить</Button>
                  <Button color="error" disabled={saving} onClick={() => setDeleting(member)} aria-label={`Удалить: ${member.name}`}>Удалить</Button>
                </div>
              </Paper>
            );
          })}
        </div>
      )}
      {formOpen && <MemberForm member={editing} onClose={() => setFormOpen(false)} onSave={async (values, id) => {
        await onSave(values, id);
        onNotify('Данные члена семьи сохранены.');
      }} />}
      {deleting && (
        <ConfirmDialog title={`Удалить: ${deleting.name}?`} blocked={hasMedicines}
          message={hasMedicines ? 'У этого человека есть приёмы. Сначала удалите их или назначьте другому члену семьи в расписании.' : 'Человек будет удалён из списка семьи.'}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            await onDelete(deleting.id);
            setDeleting(null);
            onNotify('Член семьи удалён.');
          }} />
      )}
    </>
  );
}
