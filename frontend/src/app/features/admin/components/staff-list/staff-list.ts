import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StaffAPIService } from '../../service/staff-api.service';
import { StaffDTO } from '../../model/staff.model';
import { ToastrService } from '../../../../core/services/toast.service';
import { SessionService } from '../../../../core/services/session.service';

@Component({
  selector: 'app-staff-list',
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './staff-list.html',
})
export class StaffList implements OnInit {

  private readonly staffApiService = inject(StaffAPIService);
  private readonly toastrService: ToastrService = inject(ToastrService);
  private readonly sessionService = inject(SessionService);
  private readonly router = inject(Router);

  readonly staff = signal<StaffDTO[]>([]);

  searchText = '';
  pageNo = 1;
  pageSize = 20;
  noStaffFound = false;
  staffLoader = false;
  totalRecords = 0;
  adminID: number = 0;

  ngOnInit(): void {
    const fetchAdminID = this.sessionService.loggedInUser()?.userID;
    if(fetchAdminID) this.adminID = fetchAdminID;
    this.fetchAllStaff('');
  }

  fetchAllStaff(event: any) {
    if (this.staffLoader || (event && this.staff().length >= this.totalRecords)) {
      return;
    }

    this.noStaffFound = false;
    this.staffLoader = true;

    if (event === '') {
      this.pageNo = 1;
      this.staff.set([]);
    } else {
      this.pageNo = Number(this.pageNo) + 1;
    }

    if (!this.adminID) {
      this.toastrService.showError('Unable to identify the logged-in admin.');
      this.staffLoader = false;
      return;
    }

    let params = new HttpParams()
      .set('adminID', String(this.adminID))
      .set('pageNo', String(this.pageNo))
      .set('pageSize', String(this.pageSize))

    if (this.searchText) params = params.set('searchText', this.searchText.trim());

    this.staffApiService.fetchStaffList(params).subscribe({
      next: res => this.handleStaffResponse(res, event),
      error: () => {
        if (event !== '') this.pageNo--;
        this.staffLoader = false;
      }
    });
  }

  handleStaffResponse(res: any, event: any) {
    if (res.success === true) {
      const result = res.data ?? res;
      this.pageNo = Number(result.pageNo ?? this.pageNo);
      this.totalRecords = Number(result.totalRecords ?? 0);
      const newRecords: StaffDTO[] = result.records ?? [];

      const seenIds = new Set(event === '' ? [] : this.staff().map(staff => staff.staffID));
      const uniqueRecords = newRecords.filter(staff => {
        if (seenIds.has(staff.staffID)) {
          return false;
        }
        seenIds.add(staff.staffID);
        return true;
      });

      if (event === '') {
        this.staff.set(uniqueRecords);
      } else if (uniqueRecords.length > 0) {
        this.staff.update(current => [...current, ...uniqueRecords]);
      }
      
      this.toastrService.showSuccess(res.message)
      this.noStaffFound = this.staff().length === 0;
    } else {
      this.toastrService.showError(res.message ?? 'Unable to load staff.');
    }

    this.staffLoader = false;
  }

  onSearch() {
    this.fetchAllStaff('');
  }

  editStaff(staffID: number) {
    if (!staffID) {
      this.toastrService.showError('Staff ID is Null');
      return
    }
    this.sessionService.setStaffID(staffID);
    this.router.navigate(['/admin/staff/new']);
  }

  clearStaffID(): void {
    this.sessionService.removeStaffID();
  }
}
