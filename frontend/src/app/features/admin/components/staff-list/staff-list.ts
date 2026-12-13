import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StaffAPIService } from '../../service/staff-api.service';
import { StaffDTO } from '../../model/staff.model';
import { ToastService } from '../../../../core/services/toast.service';
import { SessionService } from '../../../../core/services/session.service';

@Component({
  selector: 'app-staff-list',
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './staff-list.html',
})
export class StaffList implements OnInit {
  private readonly staffApiService = inject(StaffAPIService);
  private readonly toast = inject(ToastService);
  private readonly sessionService = inject(SessionService);
  private readonly router = inject(Router);
  readonly staff = signal<StaffDTO[]>([]);

  searchText = '';
  pageNo = 1;
  pageSize = 20;
  noStaffFound = false;
  staffLoader = false;
  loadStaffData = false;
  totalRecords = 0;
  openingStaffID: number | null = null;

  ngOnInit(): void {
    this.fetchAllStaff('');
  }

  fetchAllStaff(event: any) {
    if (this.loadStaffData || (event && this.staff().length >= this.totalRecords)) {
      return;
    }

    this.noStaffFound = false;
    this.staffLoader = true;
    this.loadStaffData = true;

    if (event === '') {
      this.pageNo = 1;
      this.staff.set([]);
    } else {
      this.pageNo = Number(this.pageNo) + 1;
    }

    const adminID = this.sessionService.loggedInUser()?.userID;
    if (!adminID) {
      this.toast.error('Unable to identify the logged-in admin.');
      this.staffLoader = false;
      this.loadStaffData = false;
      return;
    }

    let params = new HttpParams().set('adminID', String(adminID));
    if (this.searchText) params = params.set('searchText', this.searchText.trim());
    params = params.set('pageNo', String(this.pageNo));
    params = params.set('pageSize', String(this.pageSize));


    this.staffApiService.fetchStaffList(params).subscribe({
      next: res => this.handleStaffResponse(res, event),
      // APIService already shows an error toast for failed requests.
      error: () => {
        if (event !== '') this.pageNo--;
        this.loadStaffData = false;
        this.staffLoader = false;
      }
    });
  }

  handleStaffResponse(res: any, event: any) {
    if (res.success === true) {
      const result = res.serviceResult ?? res.data ?? res;
      this.pageNo = Number(result.pageNo ?? this.pageNo);
      this.totalRecords = Number(result.totalRecords ?? result.totalElements ?? 0);
      const newRecords: StaffDTO[] = result.records ?? result.content ?? [];

      if (event === '') {
        this.staff.set(newRecords);
      } else {
        const existingIds = new Set(this.staff().map(staff => staff.staffID));
        const uniqueNewRecords = newRecords.filter(staff => !existingIds.has(staff.staffID));
        if (uniqueNewRecords.length > 0) {
          this.staff.update(current => [...current, ...uniqueNewRecords]);
        }
      }
      
      this.toast.success(res.message)
      this.noStaffFound = this.staff().length === 0;
    } else {
      this.toast.error(res.message ?? 'Unable to load staff.');
    }

    this.loadStaffData = false;
    this.staffLoader = false;
  }

  onSearch() {
    this.fetchAllStaff('');
  }

  /** Row click: load the full staff details, then open the form in edit mode, prefilled. */
  openStaff(staffID: number) {
    if (this.openingStaffID) return;
    this.openingStaffID = staffID;

    this.staffApiService.getStaffById(staffID).subscribe({
      next: (res: any) => {
        this.openingStaffID = null;
        if (res?.success === false || !res?.data) {
          this.toast.error(res?.message ?? 'Unable to load staff details.');
          return;
        }
        this.router.navigate(['/admin/staff/edit', staffID], { state: { staff: res.data } });
      },
      error: () => (this.openingStaffID = null),
    });
  }
}
