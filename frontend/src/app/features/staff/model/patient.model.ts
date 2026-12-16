export enum PatientCondition {
  STABLE = 'STABLE',
  SERIOUS = 'SERIOUS',
  CRITICAL = 'CRITICAL',
  RECOVERING = 'RECOVERING',
  DISCHARGED = 'DISCHARGED',
}

export class PatientDTO {
  id: number;
  patientName: string;
  phoneNumber: string | null;
  age: number | null;
  gender: string;
  ward: string | null;
  bedNumber: string | null;
  currentCondition: PatientCondition | null;
  surgeryRequired: boolean;
  injuryDescription: string | null;
  familyContactName: string;
  familyContactPhone: string;
  hospitalName: string;
  branchName: string | null;
  navigationLink: string | null;
  staffID: number;
  admittedAt?: string;
  familyEmail: string;

  constructor() {
    this.id = null as any;
    this.patientName = '';
    this.phoneNumber = null;
    this.age = null;
    this.gender = '';
    this.ward = null;
    this.bedNumber = null;
    this.currentCondition = null;
    this.surgeryRequired = false;
    this.injuryDescription = null;
    this.familyContactName = '';
    this.familyContactPhone = '';
    this.hospitalName = '';
    this.branchName = null;
    this.navigationLink = null;
    this.staffID = null as any;
    this.familyEmail = '';
  }
}
