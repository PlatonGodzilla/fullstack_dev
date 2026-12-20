import type { ApiRequest } from '../shared/api/request';
import type { FamilyMember, Medicine, MedicineInput, MemberInput } from './types';

type ApiMedicine = Omit<Medicine, 'memberId'> & { member_id: number };

function toMedicine({ member_id, ...values }: ApiMedicine): Medicine {
  return { ...values, memberId: member_id };
}

export async function loadFamily(request: ApiRequest, signal: AbortSignal) {
  const [family, medicines] = await Promise.all([
    request<FamilyMember[]>('/family-members', { signal }),
    request<ApiMedicine[]>('/medicines', { signal }),
  ]);
  return { family, medicines: medicines.map(toMedicine) };
}

export function saveFamilyMember(request: ApiRequest, values: MemberInput, id?: number) {
  return request<FamilyMember>(id === undefined ? '/family-members' : '/family-members/' + id, {
    method: id === undefined ? 'POST' : 'PUT',
    body: JSON.stringify(values),
  });
}

export async function saveMedicineRecord(request: ApiRequest, { memberId, ...values }: MedicineInput, id?: number) {
  const medicine = await request<ApiMedicine>(id === undefined ? '/medicines' : '/medicines/' + id, {
    method: id === undefined ? 'POST' : 'PUT',
    body: JSON.stringify({ ...values, member_id: memberId }),
  });
  return toMedicine(medicine);
}

export async function setMedicineTaken(request: ApiRequest, id: number, taken: boolean) {
  const medicine = await request<ApiMedicine>('/medicines/' + id + '/taken', {
    method: 'PATCH',
    body: JSON.stringify({ taken }),
  });
  return toMedicine(medicine);
}
