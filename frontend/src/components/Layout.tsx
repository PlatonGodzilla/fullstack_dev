import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

type Props = { children: ReactNode };

export default function Layout({ children }: Props) {
  return (
    <div className="app-shell">
      <header className="site-header no-print">
        <div className="brand"><span className="brand-icon">+</span><div>Близкие<small>Забота по расписанию</small></div></div>
      </header>
      <nav className="navigation no-print" aria-label="Основная навигация">
        <NavLink to="/" end>Расписание</NavLink>
        <NavLink to="/family">Семья</NavLink>
        <NavLink to="/reminders">Напоминания</NavLink>
        <NavLink to="/doctor">Список для врача</NavLink>
      </nav>
      <main>{children}</main>
    </div>
  );
}
