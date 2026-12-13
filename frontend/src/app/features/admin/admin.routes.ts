import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'staff' },
  {
    path: 'staff',
    loadComponent: () => import('./components/staff-list/staff-list').then((m) => m.StaffList),
  },
  {
    path: 'staff/new',
    loadComponent: () => import('./components/add-staff/add-staff').then((m) => m.AddStaff),
  },
  {
    // Same page as "new", opened in edit mode.
    path: 'staff/edit/:staffID',
    loadComponent: () => import('./components/add-staff/add-staff').then((m) => m.AddStaff),
  },
];
