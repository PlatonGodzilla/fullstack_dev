import { MenuItem, TextField } from '@mui/material';
import type { FamilyMember } from './types';

type Props = {
  family: FamilyMember[];
  value: number;
  onChange: (value: number) => void;
};

export default function MemberFilter({ family, value, onChange }: Props) {
  return (
    <TextField select label="Член семьи" value={value} onChange={(event) => onChange(Number(event.target.value))} size="small" className="member-filter no-print">
      <MenuItem value={0}>Вся семья</MenuItem>
      {family.map((member) => <MenuItem key={member.id} value={member.id}>{member.name}</MenuItem>)}
    </TextField>
  );
}
