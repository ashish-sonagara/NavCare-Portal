import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Role } from '../../../../core/enum/role.enum';
import { SessionService } from '../../../../core/services/session.service';
import { AppInput } from '../../../../shared/components/app-input/app-input';
import { StaffDTO } from '../../model/staff.model';
import { StaffAPIService } from '../../service/staff-api.service';
import { ToastService } from '../../../../core/services/toast.service';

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
  private readonly toast = inject(ToastService);

  /** Filled from the route /admin/staff/edit/:staffID. Empty means "add" mode. */
  readonly staffID = input<string>();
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
    const id = Number(this.staffID());
    if (!id) return;

    this.isEdit.set(true);
    // In edit mode the password is optional: empty keeps the current one.
    this.staffForm.controls.password.setValidators([Validators.minLength(8)]);
    this.staffForm.controls.password.updateValueAndValidity();

    // The list page passes the staff it already fetched; on a page refresh we fetch it here.
    const passed = history.state?.staff as StaffDTO | undefined;
    if (passed && Number(passed.staffID) === id) {
      this.prefill(passed);
      return;
    }

    this.loading.set(true);
    this.staffApiService.getStaffById(id).subscribe({
      next: (res: any) => {
        this.loading.set(false);
        if (res?.success === false || !res?.data) {
          this.toast.error(res?.message ?? 'Unable to load staff details.');
          this.router.navigate(['/admin/staff']);
          return;
        }
        this.prefill(res.data);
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
    const dob = this.staffForm.controls.dateOfBirth;
    if (dob.value && dob.value >= this.today) dob.setErrors({ futureDate: true });

    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      return;
    }

    const admin = this.sessionService.loggedInUser();
    if (!admin) {
      this.toast.error('Unable to identify the logged-in admin.');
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
      if (!formValue.password) staff.password = null as any; // keep current password
    }

    const request$ = this.isEdit()
      ? this.staffApiService.updateStaff(staff.staffID, staff)
      : this.staffApiService.addStaff(staff);

    request$.subscribe({
      next: (response: any) => {
        this.saving.set(false);
        if (response?.success === false) {
          this.toast.error(response.message ?? 'Unable to save staff.');
          return;
        }
        this.toast.success(response?.message ?? (this.isEdit() ? 'Staff updated successfully' : 'Staff created successfully'));
        this.router.navigate(['/admin/staff']);
      },
      // APIService already shows an error toast for failed requests.
      error: () => this.saving.set(false),
    });
  }
}
