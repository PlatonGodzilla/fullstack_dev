export type FamilyMember = {
  id: number;
  name: string;
  description: string;
};

export type Medicine = {
  id: number;
  memberId: number;
  name: string;
  dose: string;
  time: string;
  note: string;
  taken: boolean;
};

export type MemberInput = Omit<FamilyMember, 'id'>;
export type MedicineInput = Omit<Medicine, 'id'>;
export type FamilyData = { family: FamilyMember[]; medicines: Medicine[] };
