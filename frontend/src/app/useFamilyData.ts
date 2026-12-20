import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { loadFamily, saveFamilyMember, saveMedicineRecord, setMedicineTaken } from '../entities/familyApi';
import type { FamilyData, MedicineInput, MemberInput } from '../entities/types';
import { describeError } from '../shared/api/request';
import type { ApiRequest } from '../shared/api/request';

function replaceOrAdd<T extends { id: number }>(items: T[], saved: T) {
  if (items.some((item) => item.id === saved.id)) {
    return items.map((item) => item.id === saved.id ? saved : item);
  }
  return [...items, saved];
}

export default function useFamilyData(request: ApiRequest) {
  const [data, setData] = useState<FamilyData | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const writing = useRef(false);

  // Используем актуальный токен, но смена токена сама по себе не перезагружает экран.
  const fetchData = useEffectEvent((signal: AbortSignal) => loadFamily(request, signal));

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const loaded = await fetchData(controller.signal);
        if (!controller.signal.aborted) setData(loaded);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(describeError(err, 'Не удалось загрузить данные. Попробуйте ещё раз.'));
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError('');
    setAttempt((current) => current + 1);
  }

  async function change(action: () => Promise<void>) {
    if (writing.current) throw new Error('Дождитесь завершения предыдущего действия.');
    writing.current = true;
    setSaving(true);
    try {
      await action();
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  function saveMember(values: MemberInput, id?: number) {
    return change(async () => {
      const member = await saveFamilyMember(request, values, id);
      setData((current) => current && { ...current, family: replaceOrAdd(current.family, member) });
    });
  }

  function deleteMember(id: number) {
    return change(async () => {
      await request<void>('/family-members/' + id, { method: 'DELETE' });
      setData((current) => current && { ...current, family: current.family.filter((member) => member.id !== id) });
    });
  }

  function saveMedicine(values: MedicineInput, id?: number) {
    return change(async () => {
      const medicine = await saveMedicineRecord(request, values, id);
      setData((current) => current && { ...current, medicines: replaceOrAdd(current.medicines, medicine) });
    });
  }

  function deleteMedicine(id: number) {
    return change(async () => {
      await request<void>('/medicines/' + id, { method: 'DELETE' });
      setData((current) => current && { ...current, medicines: current.medicines.filter((item) => item.id !== id) });
    });
  }

  function toggleTaken(id: number, taken: boolean) {
    return change(async () => {
      const medicine = await setMedicineTaken(request, id, taken);
      setData((current) => current && { ...current, medicines: replaceOrAdd(current.medicines, medicine) });
    });
  }

  return { data, error, retry, saving, saveMember, deleteMember, saveMedicine, deleteMedicine, toggleTaken };
}
