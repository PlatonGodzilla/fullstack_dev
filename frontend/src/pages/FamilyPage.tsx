import { Avatar, Paper } from '@mui/material';
import { family } from '../data';
import type { Medicine } from '../types';

type Props = { medicines: Medicine[] };

export default function FamilyPage({ medicines }: Props) {
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Рядом с близкими</p><h1>Моя семья</h1><p>У каждого — своё расписание, у вас — общая картина.</p></div></div>
      <div className="family-grid">
        {family.map((member) => {
          const personalMedicines = medicines.filter((medicine) => medicine.memberId === member.id);
          return (
            <Paper key={member.id} className="family-card" variant="outlined">
              <Avatar sx={{ bgcolor: '#e1eee8', color: 'primary.main', width: 52, height: 52 }}>{member.name[0]}</Avatar>
              <h2>{member.name}</h2><p>{member.description}</p>
              <div className="family-count">Принято: {personalMedicines.filter((medicine) => medicine.taken).length} из {personalMedicines.length}</div>
              <ul>{personalMedicines.map((medicine) => <li key={medicine.id}>{medicine.time} · {medicine.name}</li>)}</ul>
            </Paper>
          );
        })}
      </div>
    </>
  );
}
