import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Button } from '@mui/material';
import Layout from './components/Layout';
import SchedulePage from './pages/SchedulePage';
import FamilyPage from './pages/FamilyPage';
import RemindersPage from './pages/RemindersPage';
import DoctorPage from './pages/DoctorPage';
import { initialMedicines } from './data';

export default function App() {
  // Общее состояние находится здесь, чтобы отметки были видны на всех страницах.
  const [medicines, setMedicines] = useState(initialMedicines);
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  function toggleTaken(id: number) {
    setMedicines((currentMedicines) => currentMedicines.map((medicine) =>
      medicine.id === id ? { ...medicine, taken: !medicine.taken } : medicine,
    ));
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<SchedulePage medicines={medicines} onToggleTaken={toggleTaken} />} />
        <Route path="/family" element={<FamilyPage medicines={medicines} />} />
        <Route path="/reminders" element={<RemindersPage medicines={medicines} enabled={remindersEnabled} onEnabledChange={setRemindersEnabled} />} />
        <Route path="/doctor" element={<DoctorPage medicines={medicines} />} />
        <Route path="*" element={<><h1>Страница не найдена</h1><Button component={Link} to="/">Вернуться к расписанию</Button></>} />
      </Routes>
    </Layout>
  );
}
