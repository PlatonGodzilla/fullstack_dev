import type { FamilyMember, MedicineInput, MemberInput } from './types';

export type FormErrors = Record<string, string>;

export function validateMember(values: MemberInput): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = 'Введите имя.';
  else if (values.name.trim().length > 100) errors.name = 'Не больше 100 символов.';
  if (values.description.trim().length > 200) errors.description = 'Не больше 200 символов.';
  return errors;
}

export function validateMedicine(values: MedicineInput, family: FamilyMember[]): FormErrors {
  const errors: FormErrors = {};
  if (!family.some((member) => member.id === values.memberId)) {
    errors.memberId = 'Выберите члена семьи.';
  }
  if (!values.name.trim()) errors.name = 'Введите название препарата.';
  else if (values.name.trim().length > 100) errors.name = 'Не больше 100 символов.';
  if (!values.dose.trim()) errors.dose = 'Укажите дозировку.';
  else if (values.dose.trim().length > 100) errors.dose = 'Не больше 100 символов.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time)) errors.time = 'Введите время от 00:00 до 23:59.';
  if (values.note.trim().length > 500) errors.note = 'Не больше 500 символов.';
  return errors;
}
