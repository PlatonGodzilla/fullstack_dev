import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Button } from '@mui/material';

type Props = {
  children: ReactNode;
  account?: { username: string; onLogout: () => void; busy: boolean };
};

export default function Layout({ children, account }: Props) {
  return (
    <div className="app-shell">
      <header className="site-header no-print">
        <div className="brand"><span className="brand-icon">+</span><div>Близкие<small>Забота по расписанию</small></div></div>
        {account && (
          <div className="account">
            <span>{account.username}</span>
            <Button variant="outlined" disabled={account.busy} onClick={account.onLogout}>Выйти</Button>
          </div>
        )}
      </header>
      {account && <nav className="navigation no-print" aria-label="Основная навигация">
        <NavLink to="/" end>Расписание</NavLink>
        <NavLink to="/family">Семья</NavLink>
        <NavLink to="/reminders">Напоминания</NavLink>
        <NavLink to="/doctor">Список для врача</NavLink>
      </nav>}
      <main>{children}</main>
    </div>
  );
}
