import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { Header } from './layout/header/header';
import { SessionService } from './core/services/session.service';
import { ToastContainer } from './shared/components/toast/toast-container';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, ToastContainer],
  templateUrl: './app.html',
})
export class App {
  readonly sessionService = inject(SessionService);
  private readonly router = inject(Router);

  /** True on the public family page, which gets its own header (no login / logout). */
  private static readonly FAMILY_KEY = 'navcare.familyUrl';

  /** Last family page opened in this tab, so a visitor can come back to it from About NavCare. */
  readonly familyUrl = signal<string | null>(globalThis.sessionStorage?.getItem(App.FAMILY_KEY) ?? null);
  readonly isAboutRoute = signal(globalThis.location?.pathname.startsWith('/about-navcare') ?? false);

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const url = this.router.url;
      this.isAboutRoute.set(url.startsWith('/about-navcare'));
      if (url.startsWith('/family/')) {
        globalThis.sessionStorage?.setItem(App.FAMILY_KEY, url);
        this.familyUrl.set(url);
      }
    });
  }

  readonly isFamilyRoute = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/family/')),
    ),
    { initialValue: globalThis.location?.pathname.startsWith('/family/') ?? false },
  );
}
