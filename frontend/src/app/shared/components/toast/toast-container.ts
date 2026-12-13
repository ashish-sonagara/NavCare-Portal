import { Component, inject } from '@angular/core';
import { ToastrService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
})
export class ToastContainer {
  readonly toastrService: ToastrService = inject(ToastrService);
}
