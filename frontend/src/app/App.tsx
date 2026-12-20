import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Alert, Button, LinearProgress, Snackbar } from '@mui/material';
import Layout from './Layout';
import AuthForm from '../features/auth/AuthForm';
import useAuth from '../features/auth/useAuth';
import useFamilyData from './useFamilyData';
import SchedulePage from '../pages/SchedulePage';
import FamilyPage from '../pages/FamilyPage';
import RemindersPage from '../pages/RemindersPage';
import DoctorPage from '../pages/DoctorPage';
import useAsyncAction from '../shared/ui/useAsyncAction';
import type { ApiRequest } from '../shared/api/request';

function FamilyApp({ request }: { request: ApiRequest }) {
  const store = useFamilyData(request);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [message, setMessage] = useState('');
  const mark = useAsyncAction('Не удалось изменить отметку. Проверьте соединение и попробуйте ещё раз.');

  function toggleTaken(id: number, taken: boolean) {
    void mark.run(() => store.toggleTaken(id, taken));
  }

  return (
    <>
      {mark.error && <Alert severity="error" className="no-print">{mark.error}</Alert>}
      {store.error ? (
        <Alert severity="error" action={<Button color="inherit" onClick={store.retry}>Повторить</Button>}>
          {store.error}
        </Alert>
      ) : !store.data ? (
        <div role="status"><p>Загружаем расписание…</p><LinearProgress aria-label="Загрузка данных" /></div>
      ) : (
        <Routes>
          <Route path="/" element={<SchedulePage {...store.data} onSave={store.saveMedicine} onDelete={store.deleteMedicine} onToggleTaken={toggleTaken} saving={store.saving} onNotify={setMessage} />} />
          <Route path="/family" element={<FamilyPage {...store.data} onSave={store.saveMember} onDelete={store.deleteMember} saving={store.saving} onNotify={setMessage} />} />
          <Route path="/reminders" element={<RemindersPage {...store.data} enabled={remindersEnabled} onEnabledChange={setRemindersEnabled} onToggleTaken={toggleTaken} saving={store.saving} />} />
          <Route path="/doctor" element={<DoctorPage {...store.data} />} />
          <Route path="*" element={<><h1>Страница не найдена</h1><Button component={Link} to="/">Вернуться к расписанию</Button></>} />
        </Routes>
      )}
      <Snackbar open={!!message} autoHideDuration={3500} onClose={() => setMessage('')} className="no-print">
        <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </>
  );
}

export default function App() {
  const { session, error, retry, signIn, signOut, authorizedRequest } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const [leaving, setLeaving] = useState(false);

  async function handleLogout() {
    setLogoutError('');
    setLeaving(true);
    try {
      await signOut();
    } catch {
      setLogoutError('Не удалось завершить сессию. Попробуйте выйти ещё раз.');
    } finally {
      setLeaving(false);
    }
  }

  const account = session && !error
    ? { username: session.user.username, onLogout: handleLogout, busy: leaving }
    : undefined;

  return (
    <Layout account={account}>
      {logoutError && account && <Alert severity="error" className="no-print">{logoutError}</Alert>}
      {error ? (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Повторить</Button>}>{error}</Alert>
      ) : session === undefined ? (
        <div role="status"><p>Проверяем сессию…</p><LinearProgress aria-label="Проверка сессии" /></div>
      ) : session === null ? (
        <AuthForm onLogin={signIn} />
      ) : (
        <FamilyApp key={session.user.id} request={authorizedRequest} />
      )}
    </Layout>
  );
}
