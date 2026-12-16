import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionService } from '../services/session.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sessionService = inject(SessionService);
  const router = inject(Router);

  const token = sessionService.getLoggedInUser()?.token;
  const authed = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authed).pipe(
    catchError((err: HttpErrorResponse) => {
      // Token missing or expired: log out. A wrong password on the login page is also a 401, so skip it.
      if (err.status === 401 && !req.url.endsWith('/authentication/login')) {
        sessionService.removeLoggedInUser();
        void router.navigateByUrl('/login');
      }
      return throwError(() => err);
    }),
  );
};
