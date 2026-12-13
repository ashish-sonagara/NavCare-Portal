import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PatientAPIService } from '../../service/patient-api.service';
import { PatientDTO } from '../../model/patient.model';
import { ToastService } from '../../../../core/services/toast.service';
import { SessionService } from '../../../../core/services/session.service';

@Component({
  selector: 'app-patient-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './patient-list.html',
})
export class PatientList implements OnInit {
  private readonly patientApiService = inject(PatientAPIService);
  private readonly toast = inject(ToastService);
  private readonly sessionService = inject(SessionService);
  private readonly router = inject(Router);

  readonly patients = signal<PatientDTO[]>([]);

  searchText = '';
  pageNo = 1;
  pageSize = 20;
  noPatientFound = false;
  patientLoader = false;
  loadPatientData = false;
  totalRecords = 0;
  openingPatientID: number | null = null;

  ngOnInit(): void {
    this.fetchAllPatients('');
  }

  fetchAllPatients(event: any) {
    if (this.loadPatientData || (event && this.patients().length >= this.totalRecords)) {
      return;
    }

    const staffID = this.sessionService.loggedInUser()?.userID;
    if (!staffID) {
      this.toast.error('Unable to identify the logged-in staff member.');
      return;
    }

    this.noPatientFound = false;
    this.patientLoader = true;
    this.loadPatientData = true;

    if (event === '') {
      this.pageNo = 1;
      this.patients.set([]);
    } else {
      this.pageNo = Number(this.pageNo) + 1;
    }

    let params = new HttpParams().set('staffID', String(staffID));
    if (this.searchText) params = params.set('searchText', this.searchText.trim());
    params = params.set('pageNo', String(this.pageNo));
    params = params.set('pageSize', String(this.pageSize));

    this.patientApiService.fetchPatientList(params).subscribe({
      next: res => this.handlePatientResponse(res, event),
      // APIService already shows an error toast for failed requests.
      error: () => {
        if (event !== '') this.pageNo--;
        this.loadPatientData = false;
        this.patientLoader = false;
      }
    });
  }

  handlePatientResponse(res: any, event: any) {
    if (res.success === true) {
      const result = res.data;
      this.pageNo = Number(result.pageNo ?? this.pageNo);
      this.totalRecords = Number(result.totalRecords ?? 0);
      const newRecords: PatientDTO[] = result.records ?? [];

      if (event === '') {
        this.patients.set(newRecords);
      } else {
        const existingIds = new Set(this.patients().map(p => p.id));
        const uniqueNewRecords = newRecords.filter(p => !existingIds.has(p.id));
        if (uniqueNewRecords.length > 0) {
          this.patients.update(current => [...current, ...uniqueNewRecords]);
        }
      }

      this.noPatientFound = this.patients().length === 0;
    } else {
      this.toast.error(res.message ?? 'Unable to load patients.');
    }

    this.loadPatientData = false;
    this.patientLoader = false;
  }

  onSearch() {
    this.fetchAllPatients('');
  }

  /** Row click: load the full patient details, then open the form in edit mode, prefilled. */
  openPatient(patientID: number) {
    const staffID = this.sessionService.loggedInUser()?.userID;
    if (this.openingPatientID || !staffID) return;
    this.openingPatientID = patientID;

    this.patientApiService.getPatientById(patientID, staffID).subscribe({
      next: (res: any) => {
        this.openingPatientID = null;
        if (res?.success === false || !res?.data) {
          this.toast.error(res?.message ?? 'Unable to load patient details.');
          return;
        }
        this.router.navigate(['/staff/patients/edit', patientID], { state: { patient: res.data } });
      },
      error: () => (this.openingPatientID = null),
    });
  }
}
