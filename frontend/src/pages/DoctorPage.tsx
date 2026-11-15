import { useState } from 'react';
import { Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import MemberFilter from '../entities/MemberFilter';
import EmptyState from '../shared/ui/EmptyState';
import type { FamilyData } from '../entities/types';

type Props = FamilyData;

export default function DoctorPage({ family, medicines }: Props) {
  const [memberId, setMemberId] = useState(0);
  const visibleMedicines = medicines.filter((medicine) => memberId === 0 || medicine.memberId === memberId);
  const selectedName = family.find((member) => member.id === memberId)?.name ?? 'Вся семья';

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Подготовка к приёму</p><h1>Список для врача</h1><p>Лекарства и расписание: {selectedName}.</p></div><Button className="no-print" variant="contained" disabled={visibleMedicines.length === 0} onClick={() => window.print()}>Распечатать список</Button></div>
      <div className="filter-row"><MemberFilter family={family} value={memberId} onChange={setMemberId} /></div>
      {visibleMedicines.length === 0 ? <EmptyState title="Список пока пуст">Добавьте приёмы в расписание или выберите другого члена семьи.</EmptyState> : <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Список лекарств для врача">
          <TableHead><TableRow><TableCell>Член семьи</TableCell><TableCell>Препарат</TableCell><TableCell>Дозировка</TableCell><TableCell>Время</TableCell><TableCell>Примечание</TableCell></TableRow></TableHead>
          <TableBody>{visibleMedicines.map((medicine) => <TableRow key={medicine.id}><TableCell>{family.find((member) => member.id === medicine.memberId)?.name}</TableCell><TableCell>{medicine.name}</TableCell><TableCell>{medicine.dose}</TableCell><TableCell>{medicine.time}</TableCell><TableCell>{medicine.note}</TableCell></TableRow>)}</TableBody>
        </Table>
      </TableContainer>}
    </>
  );
}
