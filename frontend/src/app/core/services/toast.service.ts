import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning';

export interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

/** App-wide toasts. Inject it anywhere and call showSuccess(), showError() or showWarning(). */
@Injectable({ providedIn: 'root' })
export class ToastrService {
  private nextId = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  readonly toasts = signal<Toast[]>([]);

  showSuccess(message: string, title = 'Success', duration = 3000): void {
    this.show('success', message, title, duration);
  }

  showError(message: string, title = 'Error', duration = 5000): void {
    this.show('error', message, title, duration);
  }

  showWarning(message: string, title = 'Warning', duration = 4000): void {
    this.show('warning', message, title, duration);
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update(list => list.filter(t => t.id !== id));
  }

  private show(type: ToastType, message: string, title: string, duration: number): void {
    // Skip an identical toast that is already on screen (e.g. repeated API failures).
    if (this.toasts().some(t => t.type === type && t.message === message)) return;

    const id = ++this.nextId;
    this.toasts.update(list => [...list.slice(-4), { id, type, title, message }]);
    if (duration > 0) {
      this.timers.set(id, setTimeout(() => this.dismiss(id), duration));
    }
  }
}
