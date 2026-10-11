import type { FamilyMember, Medicine } from './types';

// Условные названия и дозировки нужны только для демонстрации интерфейса.
export const family: FamilyMember[] = [
  { id: 1, name: 'Анна', description: 'Мама' },
  { id: 2, name: 'Михаил', description: 'Папа' },
  { id: 3, name: 'Елена', description: 'Бабушка' },
];

export const initialMedicines: Medicine[] = [
  { id: 1, memberId: 1, name: 'Препарат А', dose: '1 таблетка', time: '08:00', note: 'После завтрака', taken: false },
  { id: 2, memberId: 3, name: 'Препарат Б', dose: '1 капсула', time: '09:00', note: 'По назначению врача', taken: false },
  { id: 3, memberId: 2, name: 'Препарат В', dose: '1 таблетка', time: '13:00', note: 'После обеда', taken: false },
  { id: 4, memberId: 3, name: 'Препарат Г', dose: '1 таблетка', time: '20:00', note: 'После ужина', taken: false },
];
