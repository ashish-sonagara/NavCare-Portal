import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SessionService } from '../../../../core/services/session.service';
import { ToastrService } from '../../../../core/services/toast.service';
import { AppInput } from '../../../../shared/components/app-input/app-input';
import { PatientCondition, PatientDTO } from '../../model/patient.model';
import { PatientAPIService } from '../../service/patient-api.service';
import { ShortLinkPipe } from '../../../../shared/pipes/short-link.pipe';

@Component({
  selector: 'app-add-patient',
  imports: [ReactiveFormsModule, RouterLink, AppInput, ShortLinkPipe],
  templateUrl: './add-patient.html',
})
export class AddPatient implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly patientApiService = inject(PatientAPIService);
  private readonly sessionService = inject(SessionService);
  private readonly toastrService: ToastrService = inject(ToastrService);

  readonly patientID = signal<string | null>(null);
  readonly isEdit = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly editingLink = signal(true);

  readonly conditions = Object.values(PatientCondition);
  readonly genders = ['Male', 'Female', 'Other'];

  readonly patientForm = this.fb.nonNullable.group({
    patientName: ['', [Validators.required]],
    age: ['', [Validators.required, Validators.min(0), Validators.max(130)]],
    gender: ['', [Validators.required]],
    phoneNumber: ['', [Validators.pattern(/^\d{10}$/)]],
    currentCondition: ['', [Validators.required]],
    surgeryRequired: [false],
    ward: [''],
    bedNumber: [''],
    injuryDescription: [''],
    familyContactName: ['', [Validators.required]],
    familyContactPhone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    familyEmail: ['', [Validators.email]],
    hospitalName: ['', [Validators.required]],
    branchName: [''],
    navigationLink: ['', [Validators.pattern(/^https?:\/\/\S+$/)]],
  });

  ngOnInit(): void {
    const patientID = this.sessionService.getPatientID();
    const staffID = this.sessionService.loggedInUser()?.userID;

    if (!staffID) {
      this.toastrService.showError('Unable to identify the logged-in staff member.');
      this.sessionService.removePatientID();
      this.router.navigate(['/staff/patients']);
      return;
    }

    if (patientID) {
      this.patientID.set(patientID);
      this.isEdit.set(true);
      this.fetchPatientByID(Number(patientID), staffID);
    }
  }

  private fetchPatientByID(patientID: number, staffID: number): void {
    this.loading.set(true);

    this.patientApiService.getPatientById(patientID, staffID).subscribe({
      next: (res: any) => {
        this.loading.set(false);
        if (res?.success === true) {
          this.prefill(res.data);
        }
      },
      error: () => {
        this.loading.set(false);
        this.sessionService.removePatientID();
        this.router.navigate(['/staff/patients']);
      },
    });
  }

  private prefill(p: PatientDTO): void {
    this.patientForm.patchValue({
      patientName: p.patientName ?? '',
      age: p.age != null ? String(p.age) : '',
      gender: p.gender ?? '',
      phoneNumber: p.phoneNumber ?? '',
      currentCondition: p.currentCondition ?? '',
      surgeryRequired: !!p.surgeryRequired,
      ward: p.ward ?? '',
      bedNumber: p.bedNumber ?? '',
      injuryDescription: p.injuryDescription ?? '',
      familyContactName: p.familyContactName ?? '',
      familyContactPhone: p.familyContactPhone ?? '',
      familyEmail: p.familyEmail ?? '',
      hospitalName: p.hospitalName ?? '',
      branchName: p.branchName ?? '',
      navigationLink: p.navigationLink ?? '',
    });
    this.editingLink.set(!p.navigationLink);
  }

  clearPatientID(): void {
    this.sessionService.removePatientID();
  }

  /** When the link input loses focus with a valid link, collapse it into the short chip. */
  collapseLink(): void {
    const link = this.patientForm.controls.navigationLink;
    link.setValue(link.value.trim());
    if (link.value && link.valid) this.editingLink.set(false);
  }

  fieldError(controlName: keyof typeof this.patientForm.controls): string | null {
    const control = this.patientForm.controls[controlName];
    if (!control.touched || !control.errors) return null;
    if (control.errors['required']) return 'This field is required';
    if (control.errors['email']) return 'Enter a valid email address';
    if (control.errors['pattern']) {
      return controlName === 'navigationLink'
        ? 'Paste a full link starting with https://'
        : 'Phone number must have exactly 10 digits';
    }
    if (control.errors['min'] || control.errors['max']) return 'Enter a valid age';
    return null;
  }

  save(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      if (this.patientForm.controls.navigationLink.invalid) this.editingLink.set(true);
      return;
    }

    const staffID = this.sessionService.loggedInUser()?.userID;
    if (!staffID) {
      this.toastrService.showError('Unable to identify the logged-in staff member.');
      return;
    }

    const v = this.patientForm.getRawValue();
    const patient = new PatientDTO();
    Object.assign(patient, {
      ...v,
      age: Number(v.age),
      currentCondition: v.currentCondition as PatientCondition,
      phoneNumber: v.phoneNumber.trim() || null,
      ward: v.ward.trim() || null,
      bedNumber: v.bedNumber.trim() || null,
      injuryDescription: v.injuryDescription.trim() || null,
      familyEmail: v.familyEmail.trim(),
      hospitalName: v.hospitalName.trim(),
      branchName: v.branchName.trim() || null,
      navigationLink: v.navigationLink.trim() || null,
      staffID,
    });

    if (this.isEdit()) patient.id = Number(this.patientID());

    const request$ = this.isEdit()
      ? this.patientApiService.updatePatient(patient.id, patient)
      : this.patientApiService.addPatient(patient);

    this.saving.set(true);
    request$.subscribe({
      next: (res: any) => {
        if (res.success === true) {
          this.saving.set(false);
          this.toastrService.showSuccess(res?.message);
          this.patientForm.reset()
          this.sessionService.removePatientID();
          this.router.navigate(['/staff/patients']);
        }
      },
      error: (res: any) => {
        this.saving.set(false)
        this.toastrService.showError(res.message ?? 'Unable to save patient.');
      }
    });
  }

  deletePatient(): void {
    const staffID = this.sessionService.loggedInUser()?.userID;
    const name = this.patientForm.controls.patientName.value || 'this patient';
    if (!staffID || !confirm(`Delete ${name}? This cannot be undone.`)) return;

    this.deleting.set(true);
    this.patientApiService.deletePatient(Number(this.patientID()), staffID).subscribe({
      next: (response: any) => {
        this.deleting.set(false);
        if (response?.success === false) {
          this.toastrService.showError(response.message ?? 'Unable to delete patient.');
          return;
        }
        this.toastrService.showSuccess(response?.message ?? 'Patient deleted successfully');
        this.sessionService.removePatientID();
        this.router.navigate(['/staff/patients']);
      },
      error: () => this.deleting.set(false),
    });
  }
}
