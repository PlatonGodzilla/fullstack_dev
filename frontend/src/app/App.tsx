import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Alert, Button, LinearProgress, Snackbar } from '@mui/material';
import Layout from './Layout';
import useFamilyData from './useFamilyData';
import SchedulePage from '../pages/SchedulePage';
import FamilyPage from '../pages/FamilyPage';
import RemindersPage from '../pages/RemindersPage';
import DoctorPage from '../pages/DoctorPage';

export default function App() {
  const store = useFamilyData();
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [message, setMessage] = useState('');

  return (
    <Layout>
      {store.error ? (
        <Alert severity="error" action={<Button color="inherit" onClick={store.retry}>Повторить</Button>}>
          {store.error}
        </Alert>
      ) : !store.data ? (
        <div role="status"><p>Загружаем расписание…</p><LinearProgress aria-label="Загрузка данных" /></div>
      ) : (
        <Routes>
          <Route path="/" element={<SchedulePage {...store.data} onSave={store.saveMedicine} onDelete={store.deleteMedicine} onToggleTaken={store.toggleTaken} onNotify={setMessage} />} />
          <Route path="/family" element={<FamilyPage {...store.data} onSave={store.saveMember} onDelete={store.deleteMember} onNotify={setMessage} />} />
          <Route path="/reminders" element={<RemindersPage {...store.data} enabled={remindersEnabled} onEnabledChange={setRemindersEnabled} onToggleTaken={store.toggleTaken} />} />
          <Route path="/doctor" element={<DoctorPage {...store.data} />} />
          <Route path="*" element={<><h1>Страница не найдена</h1><Button component={Link} to="/">Вернуться к расписанию</Button></>} />
        </Routes>
      )}
      <Snackbar open={!!message} autoHideDuration={3500} onClose={() => setMessage('')} className="no-print">
        <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </Layout>
  );
}
