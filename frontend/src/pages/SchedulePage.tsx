import { useState } from 'react';
import { Button, Chip, Paper } from '@mui/material';
import MemberFilter from '../components/MemberFilter';
import { family } from '../data';
import type { Medicine } from '../types';

type Props = {
  medicines: Medicine[];
  onToggleTaken: (id: number) => void;
};

export default function SchedulePage({ medicines, onToggleTaken }: Props) {
  const [memberId, setMemberId] = useState(0);
  const visibleMedicines = medicines.filter((medicine) => memberId === 0 || medicine.memberId === memberId);
  const takenCount = visibleMedicines.filter((medicine) => medicine.taken).length;

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Ежедневная забота</p><h1>Расписание на день</h1><p>Все приёмы лекарств вашей семьи в одном месте.</p></div><MemberFilter value={memberId} onChange={setMemberId} /></div>
      <div className="stats-grid">
        <Paper className="stat" variant="outlined"><span>Всего приёмов</span><strong>{visibleMedicines.length}</strong></Paper>
        <Paper className="stat" variant="outlined"><span>Принято</span><strong>{takenCount}</strong></Paper>
        <Paper className="stat" variant="outlined"><span>Осталось</span><strong>{visibleMedicines.length - takenCount}</strong></Paper>
      </div>
      <h2>План приёма</h2>
      <div className="medicine-list">
        {visibleMedicines.map((medicine) => (
          <Paper key={medicine.id} variant="outlined" className="medicine-card">
            <time>{medicine.time}</time>
            <div className="medicine-info"><h3>{medicine.name}</h3><p>{family.find((member) => member.id === medicine.memberId)?.name} · {medicine.dose}</p><small>{medicine.note}</small></div>
            <Chip label={medicine.taken ? 'Принято' : 'По расписанию'} color={medicine.taken ? 'success' : 'default'} size="small" />
            <Button variant={medicine.taken ? 'outlined' : 'contained'} onClick={() => onToggleTaken(medicine.id)} aria-label={`${medicine.taken ? 'Отменить приём' : 'Отметить принятым'}: ${medicine.name}`}>
              {medicine.taken ? 'Отменить' : 'Принято'}
            </Button>
          </Paper>
        ))}
      </div>
    </>
  );
}
