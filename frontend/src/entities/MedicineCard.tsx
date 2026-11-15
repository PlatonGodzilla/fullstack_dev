import type { ReactNode } from 'react';
import { Chip, Paper } from '@mui/material';
import type { FamilyMember, Medicine } from './types';

type Props = { medicine: Medicine; family: FamilyMember[]; children?: ReactNode };

export default function MedicineCard({ medicine, family, children }: Props) {
  return (
    <Paper variant="outlined" className={`medicine-card ${medicine.taken ? 'is-taken' : ''}`}>
      <time>{medicine.time}</time>
      <div className="medicine-info">
        <h3>{medicine.name}</h3>
        <p>{family.find((member) => member.id === medicine.memberId)?.name} · {medicine.dose}</p>
        <small>{medicine.note}</small>
      </div>
      <Chip label={medicine.taken ? 'Принято' : 'По расписанию'} color={medicine.taken ? 'success' : 'default'} size="small" />
      {children && <div className="card-actions">{children}</div>}
    </Paper>
  );
}
