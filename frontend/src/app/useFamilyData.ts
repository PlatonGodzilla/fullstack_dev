import { useEffect, useState } from 'react';
import type { FamilyData, MedicineInput, MemberInput } from '../entities/types';

function nextId(items: { id: number }[]) {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

export default function useFamilyData() {
  const [data, setData] = useState<FamilyData | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}demo-data.json`, { signal: controller.signal });
        if (!response.ok) throw new Error('Не удалось загрузить данные.');
        const loaded: FamilyData = await response.json();
        if (!Array.isArray(loaded.family) || !Array.isArray(loaded.medicines)) {
          throw new Error('Неверный формат данных.');
        }
        if (!controller.signal.aborted) setData(loaded);
      } catch {
        if (!controller.signal.aborted) setError('Не удалось загрузить данные. Попробуйте ещё раз.');
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError('');
    setAttempt((current) => current + 1);
  }

  function saveMember(values: MemberInput, id?: number) {
    setData((current) => {
      if (!current) return current;
      const member = { ...values, id: id ?? nextId(current.family) };
      return {
        ...current,
        family: id === undefined ? [...current.family, member]
          : current.family.map((item) => item.id === id ? member : item),
      };
    });
  }

  function deleteMember(id: number) {
    setData((current) => {
      if (!current || current.medicines.some((item) => item.memberId === id)) return current;
      return { ...current, family: current.family.filter((member) => member.id !== id) };
    });
  }

  function saveMedicine(values: MedicineInput, id?: number) {
    setData((current) => {
      if (!current || !current.family.some((member) => member.id === values.memberId)) return current;
      const medicine = { ...values, id: id ?? nextId(current.medicines) };
      return {
        ...current,
        medicines: id === undefined ? [...current.medicines, medicine]
          : current.medicines.map((item) => item.id === id ? medicine : item),
      };
    });
  }

  function deleteMedicine(id: number) {
    setData((current) => current && ({
      ...current, medicines: current.medicines.filter((item) => item.id !== id),
    }));
  }

  function toggleTaken(id: number) {
    setData((current) => current && ({
      ...current,
      medicines: current.medicines.map((item) => item.id === id ? { ...item, taken: !item.taken } : item),
    }));
  }

  return { data, error, retry, saveMember, deleteMember, saveMedicine, deleteMedicine, toggleTaken };
}
