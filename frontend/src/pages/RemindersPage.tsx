import { Alert, Button, FormControlLabel, Paper, Switch } from '@mui/material';
import MedicineCard from '../entities/MedicineCard';
import EmptyState from '../shared/ui/EmptyState';
import type { FamilyData } from '../entities/types';

type Props = FamilyData & {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onToggleTaken: (id: number, taken: boolean) => void;
  saving: boolean;
};

export default function RemindersPage({ family, medicines, enabled, onEnabledChange, onToggleTaken, saving }: Props) {
  const pendingMedicines = medicines.filter((medicine) => !medicine.taken).sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Всё под рукой</p><h1>Напоминания</h1><p>Приёмы, которые ещё не отмечены в расписании.</p></div></div>
      <Paper className="settings-card" variant="outlined">
        <FormControlLabel control={<Switch checked={enabled} onChange={(event) => onEnabledChange(event.target.checked)} />} label="Показывать напоминания" />
      </Paper>
      {!enabled ? <Alert severity="info">Показ напоминаний выключен.</Alert>
        : medicines.length === 0 ? <EmptyState title="Напоминаний пока нет">Добавьте приёмы на странице расписания.</EmptyState>
        : pendingMedicines.length === 0 ? <Alert severity="success">Все приёмы отмечены. На сегодня всё!</Alert>
        : <div className="medicine-list">{pendingMedicines.map((medicine) => (
          <MedicineCard key={medicine.id} medicine={medicine} family={family}>
            <Button variant="contained" disabled={saving} onClick={() => onToggleTaken(medicine.id, true)} aria-label={`Отметить принятым: ${medicine.name}`}>Принято</Button>
          </MedicineCard>
        ))}</div>}
    </>
  );
}
