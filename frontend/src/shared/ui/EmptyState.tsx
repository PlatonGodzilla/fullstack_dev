import type { ReactNode } from 'react';
import { Paper } from '@mui/material';

type Props = { title: string; children: ReactNode };

export default function EmptyState({ title, children }: Props) {
  return <Paper variant="outlined" className="empty-state"><h2>{title}</h2><p>{children}</p></Paper>;
}
