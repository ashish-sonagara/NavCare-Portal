import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { PatientAPIService } from '../../../staff/service/patient-api.service';
import { PatientDTO } from '../../../staff/model/patient.model';

const REFRESH_MS = 30_000;

@Component({
  selector: 'app-my-patient',
  imports: [DatePipe],
  templateUrl: './my-patient.html',
  styleUrl: './my-patient.scss',
})
export class MyPatient implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly patientApi = inject(PatientAPIService);
  private readonly destroyRef = inject(DestroyRef);

  readonly patient = signal<PatientDTO | null>(null);
  readonly loading = signal(true);
  readonly refreshing = signal(false);
  readonly error = signal<string | null>(null);
  readonly lastUpdated = signal<Date | null>(null);
  readonly copied = signal(false);

  private patientID = 0;

  /** Staff-provided navigation link if it is a web link, else a Google Maps search for the hospital. */
  readonly mapUrl = computed(() => {
    const p = this.patient();
    if (!p) return null;
    if (p.navigationLink && /^https?:\/\//i.test(p.navigationLink.trim())) return p.navigationLink.trim();
    const query = [p.hospitalName, p.branchName].filter(Boolean).join(' ');
    return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null;
  });

  ngOnInit(): void {
    this.patientID = Number(this.route.snapshot.paramMap.get('patientID'));
    if (!Number.isInteger(this.patientID) || this.patientID <= 0) {
      this.loading.set(false);
      this.error.set('This link is not valid. Please use the link you received from the hospital.');
      return;
    }

    this.load();
    // Keep the page live so the family always sees the latest condition.
    const timer = setInterval(() => this.load(true), REFRESH_MS);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  load(silent = false): void {
    if (this.refreshing()) return;
    if (!silent && this.patient()) this.refreshing.set(true);
    if (silent) this.refreshing.set(true);

    this.patientApi.getPatientForFamily(this.patientID).subscribe({
      next: (res: any) => {
        if (res?.success && res.data) {
          this.patient.set(res.data);
          this.error.set(null);
          this.lastUpdated.set(new Date());
        } else if (!this.patient()) {
          this.error.set(res?.message ?? 'Patient details are not available.');
        }
        this.loading.set(false);
        this.refreshing.set(false);
      },
      error: (err: any) => {
        // Keep showing the last good data if a background refresh fails.
        if (!this.patient()) {
          this.error.set(err?.message ?? 'We could not load the patient details. Please try again.');
        }
        this.loading.set(false);
        this.refreshing.set(false);
      },
    });
  }

  retry(): void {
    this.loading.set(true);
    this.error.set(null);
    this.load();
  }

  async copyBed(): Promise<void> {
    const p = this.patient();
    if (!p) return;
    const text = `${p.patientName} — ${p.hospitalName}${p.branchName ? ' · ' + p.branchName : ''}, Ward ${p.ward || '-'}, Bed ${p.bedNumber || '-'}`;
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }
}
