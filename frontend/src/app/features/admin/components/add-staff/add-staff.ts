import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Role } from '../../../../core/enum/role.enum';
import { SessionService } from '../../../../core/services/session.service';
import { AppInput } from '../../../../shared/components/app-input/app-input';
import { StaffDTO } from '../../model/staff.model';
import { StaffAPIService } from '../../service/staff-api.service';
import { ToastrService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-add-staff',
  imports: [ReactiveFormsModule, RouterLink, AppInput],
  templateUrl: './add-staff.html',
})
export class AddStaff implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly staffApiService = inject(StaffAPIService);
  private readonly sessionService = inject(SessionService);
  private readonly toastrService: ToastrService = inject(ToastrService);

  readonly staffID = signal<string | null>(null);
  readonly isEdit = signal(false);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly today = new Date().toISOString().slice(0, 10);

  readonly staffForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    userName: ['', [Validators.required]],
    phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    dateOfBirth: ['', [Validators.required]],
    hospitalName: ['', [Validators.required]],
    branchName: [''],
    city: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit(): void {
    const staffID = this.sessionService.getStaffID();
    if (staffID) {
      this.staffID.set(staffID);
      this.isEdit.set(true);
      this.fetchStaffByID(staffID);
    }

    if (this.isEdit()) {
      this.staffForm.controls.password.clearValidators();
      this.staffForm.controls.password.updateValueAndValidity();
    }
  }

  fetchStaffByID(staffID: string) {
    this.loading.set(true);

    this.staffApiService.getStaffById(Number(staffID)).subscribe({
      next: (res: any) => {
        this.loading.set(false);
        if (res.success === true) {
          this.prefill(res.data);
        }
        else{
          this.toastrService.showError(res.message , "Error Message")
        }
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/admin/staff']);
      },
    });
  }

  private prefill(staff: StaffDTO): void {
    this.staffForm.patchValue({
      name: staff.name ?? '',
      userName: staff.userName ?? '',
      phoneNumber: staff.phoneNumber ?? '',
      email: staff.email ?? '',
      dateOfBirth: staff.dateOfBirth ?? '',
      hospitalName: staff.hospitalName ?? '',
      branchName: staff.branchName ?? '',
      city: staff.city ?? '',
      password: '',
    });
  }

  fieldError(controlName: keyof typeof this.staffForm.controls): string | null {
    const control = this.staffForm.controls[controlName];
    if (!control.touched || !control.errors) return null;
    if (control.errors['required']) return 'This field is required';
    if (control.errors['email']) return 'Enter a valid email address';
    if (control.errors['pattern']) return 'Phone number must have exactly 10 digits';
    if (control.errors['futureDate']) return 'Date of birth must be in the past';
    if (control.errors['minlength']) return 'Password must contain at least 8 characters';
    return null;
  }

  save(): void {
    console.log("passed")
    const dob = this.staffForm.controls.dateOfBirth;
    if (dob.value && dob.value >= this.today) dob.setErrors({ futureDate: true });

    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      const fields = [
        ['name', 'Name'],
        ['userName', 'Username'],
        ['phoneNumber', 'Phone number'],
        ['email', 'Email'],
        ['dateOfBirth', 'Date of birth'],
        ['hospitalName', 'Hospital name'],
        ['branchName', 'Branch name'],
        ['city', 'City'],
        ['password', 'Password'],
      ] as const;
      const invalidField = fields.find(([controlName]) => this.staffForm.controls[controlName].invalid);

      if (invalidField) {
        this.toastrService.showError(`${invalidField[1]}: ${this.fieldError(invalidField[0]) ?? 'Please check this field.'}`);
      }
      return;
    }

    const admin = this.sessionService.loggedInUser();
    if (!admin) {
      this.toastrService.showError('Unable to identify the logged-in admin.');
      return;
    }

    const formValue = this.staffForm.getRawValue();
    const staff = new StaffDTO();
    Object.assign(staff, formValue, {
      branchName: formValue.branchName.trim() || null,
      role: Role.STAFF,
      adminID: admin.userID,
    });

    this.saving.set(true);

    if (this.isEdit()) {
      staff.staffID = Number(this.staffID());
      staff.password = null as any;
    }

    const request$ = this.isEdit()
      ? this.staffApiService.updateStaff(staff.staffID, staff)
      : this.staffApiService.addStaff(staff);

    request$.subscribe({
      next: (res: any) => {
        this.saving.set(false);
        if (res?.success === true) {
          this.toastrService.showSuccess(res?.message);
          this.sessionService.removeStaffID();
          this.staffForm.reset();
          this.router.navigate(['/admin/staff']);
        }
      },
      error: (res: any) => {
        this.toastrService.showError(res.message ?? "Error while Creating/Updating staff", "Error Message")
        this.saving.set(false)
      }
    });
  }
}
