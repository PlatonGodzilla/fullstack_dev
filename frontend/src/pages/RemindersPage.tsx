import { Alert, FormControlLabel, Paper, Switch } from '@mui/material';
import { family } from '../data';
import type { Medicine } from '../types';

type Props = {
  medicines: Medicine[];
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
};

export default function RemindersPage({ medicines, enabled, onEnabledChange }: Props) {
  const pendingMedicines = medicines.filter((medicine) => !medicine.taken);
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Всё под рукой</p><h1>Напоминания</h1><p>Приёмы, которые ещё не отмечены в расписании.</p></div></div>
      <Paper className="settings-card" variant="outlined">
        <FormControlLabel control={<Switch checked={enabled} onChange={(event) => onEnabledChange(event.target.checked)} />} label="Показывать напоминания" />
      </Paper>
      {!enabled ? <Alert severity="info">Показ напоминаний выключен.</Alert> : pendingMedicines.length === 0 ? <Alert severity="success">Все приёмы отмечены. На сегодня всё!</Alert> : (
        <div className="medicine-list">{pendingMedicines.map((medicine) => (
          <Paper key={medicine.id} className="medicine-card" variant="outlined">
            <time>{medicine.time}</time><div className="medicine-info"><h3>{medicine.name}</h3><p>{family.find((member) => member.id === medicine.memberId)?.name} · {medicine.dose}</p></div><span className="muted">Ожидает отметки</span>
          </Paper>
        ))}</div>
      )}
    </>
  );
}
