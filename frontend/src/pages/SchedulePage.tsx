import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Paper } from '@mui/material';
import MemberFilter from '../entities/MemberFilter';
import MedicineCard from '../entities/MedicineCard';
import type { FamilyData, Medicine, MedicineInput } from '../entities/types';
import MedicineForm from '../features/MedicineForm';
import ConfirmDialog from '../shared/ui/ConfirmDialog';
import EmptyState from '../shared/ui/EmptyState';

type Props = FamilyData & {
  onSave: (values: MedicineInput, id?: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onToggleTaken: (id: number, taken: boolean) => void;
  saving: boolean;
  onNotify: (message: string) => void;
};

export default function SchedulePage({ family, medicines, onSave, onDelete, onToggleTaken, saving, onNotify }: Props) {
  const [memberId, setMemberId] = useState(0);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Medicine | null>(null);
  const visibleMedicines = medicines.filter((medicine) => memberId === 0 || medicine.memberId === memberId)
    .sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id);
  const takenCount = visibleMedicines.filter((medicine) => medicine.taken).length;

  function openForm(medicine: Medicine | null) {
    setEditing(medicine);
    setFormOpen(true);
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">Ежедневная забота</p><h1>Расписание на день</h1><p>Все приёмы лекарств вашей семьи в одном месте.</p></div>
        <Button variant="contained" disabled={saving || family.length === 0} onClick={() => openForm(null)}>Добавить приём</Button>
      </div>
      <div className="filter-row"><MemberFilter family={family} value={memberId} onChange={setMemberId} /></div>
      <div className="stats-grid" aria-live="polite">
        <Paper className="stat" variant="outlined"><span>Всего приёмов</span><strong>{visibleMedicines.length}</strong></Paper>
        <Paper className="stat" variant="outlined"><span>Принято</span><strong>{takenCount}</strong></Paper>
        <Paper className="stat" variant="outlined"><span>Осталось</span><strong>{visibleMedicines.length - takenCount}</strong></Paper>
      </div>
      <h2>План приёма</h2>
      {family.length === 0 ? <EmptyState title="Сначала добавьте члена семьи"><Link to="/family">Перейти к семье</Link>, чтобы начать составлять расписание.</EmptyState>
        : visibleMedicines.length === 0 ? <EmptyState title="Приёмов пока нет">Добавьте приём для выбранного человека или выберите другого члена семьи.</EmptyState>
        : <div className="medicine-list">{visibleMedicines.map((medicine) => (
          <MedicineCard key={medicine.id} medicine={medicine} family={family}>
            <Button variant={medicine.taken ? 'outlined' : 'contained'} disabled={saving} onClick={() => onToggleTaken(medicine.id, !medicine.taken)} aria-label={`${medicine.taken ? 'Отменить приём' : 'Отметить принятым'}: ${medicine.name}`}>
              {medicine.taken ? 'Отменить' : 'Принято'}
            </Button>
            <Button disabled={saving} onClick={() => openForm(medicine)} aria-label={`Редактировать: ${medicine.name}`}>Изменить</Button>
            <Button color="error" disabled={saving} onClick={() => setDeleting(medicine)} aria-label={`Удалить: ${medicine.name}`}>Удалить</Button>
          </MedicineCard>
        ))}</div>}
      {formOpen && <MedicineForm medicine={editing} family={family} initialMemberId={memberId} onClose={() => setFormOpen(false)} onSave={async (values, id) => {
        await onSave(values, id);
        onNotify('Запись о приёме сохранена.');
      }} />}
      {deleting && <ConfirmDialog title="Удалить приём?" message={`${deleting.name}, ${deleting.time}. Запись будет удалена из расписания.`} onCancel={() => setDeleting(null)} onConfirm={async () => {
        await onDelete(deleting.id);
        setDeleting(null);
        onNotify('Приём удалён.');
      }} />}
    </>
  );
}
