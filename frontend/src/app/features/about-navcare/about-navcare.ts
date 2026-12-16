import { AfterViewInit, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../core/services/session.service';

type StoryMode = 'without' | 'with';
type RoleKey = 'ADMIN' | 'STAFF' | 'FAMILY';

@Component({
  selector: 'app-about-navcare',
  imports: [RouterLink],
  templateUrl: './about-navcare.html',
  styleUrl: './about-navcare.scss',
})
export class AboutNavCare implements AfterViewInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  readonly sessionService = inject(SessionService);

  /** "Without / With NavCare" comparison toggle. */
  readonly storyMode = signal<StoryMode>('without');

  readonly story: Record<StoryMode, { time: string; text: string }[]> = {
    without: [
      { time: 'The accident', text: 'An ambulance takes the injured person to the nearest branch of the hospital group.' },
      { time: 'The phone call', text: 'The family hears only the hospital name, not which of its branches.' },
      { time: 'The wrong door', text: 'They rush to the main branch they know. The patient is not there.' },
      { time: 'Lost time', text: 'Calls, front desks and another trip across the city while decisions are waiting.' },
    ],
    with: [
      { time: 'The accident', text: 'An ambulance takes the injured person to the nearest branch of the hospital group.' },
      { time: 'Logged on arrival', text: 'Staff register the patient: condition, ward, bed and the exact branch.' },
      { time: 'One secure link', text: 'The emergency contact gets a private link on WhatsApp straight away.' },
      { time: 'Straight there', text: 'The family sees live status and taps "Get navigation" to reach the right branch.' },
    ],
  };

  /** "How it works" stepper. */
  readonly activeStep = signal(0);
  readonly steps = [
    {
      title: 'Patient arrives',
      short: 'Arrival',
      text: 'An accident patient reaches one branch of a multi-location hospital. Often unconscious, often without ID, and often not at the branch the family would guess.',
      points: ['Any branch, any time', 'No family present yet'],
    },
    {
      title: 'Staff log the intake',
      short: 'Intake',
      text: 'Emergency desk staff fill a structured intake form: who the patient is, current condition, whether surgery is needed, ward and bed, and the family contact.',
      points: ['Structured form, no free-text guessing', 'Condition: stable to critical', 'Exact hospital branch and map link'],
    },
    {
      title: 'Secure link is shared',
      short: 'Share',
      text: 'NavCare creates a private link for that one patient. Staff send it to the emergency contact over WhatsApp, the app families already use.',
      points: ['One link, one patient', 'No app to install', 'Shared in seconds'],
    },
    {
      title: 'Family follows live',
      short: 'Follow',
      text: 'The family opens the link to see live status and the exact branch, then taps "Get navigation" to open Google Maps directly to the right door.',
      points: ['Live condition and ward', 'Google Maps to the exact branch', 'Sees only their own patient'],
    },
  ];
  readonly currentStep = computed(() => this.steps[this.activeStep()]);

  /** Role tabs. */
  readonly activeRole = signal<RoleKey>('STAFF');
  readonly roles: Record<RoleKey, { label: string; title: string; text: string; can: string[] }> = {
    ADMIN: {
      label: 'Admin',
      title: 'Hospital admin',
      text: 'Sets up the hospital team. Each admin manages only their own staff.',
      can: ['Create staff accounts', 'Update staff details', 'Search and review the team'],
    },
    STAFF: {
      label: 'Staff',
      title: 'Emergency desk staff',
      text: 'Registers arriving patients and keeps their status up to date.',
      can: ['Register patients on arrival', 'Update condition, ward and bed', 'Add the branch navigation link', 'Share the secure link with family'],
    },
    FAMILY: {
      label: 'Family',
      title: 'Family member',
      text: 'Gets one secure link and sees only their own patient. Nothing else.',
      can: ['See live patient status', 'See the exact branch and ward', 'Navigate there with Google Maps'],
    },
  };
  readonly roleKeys: RoleKey[] = ['ADMIN', 'STAFF', 'FAMILY'];

  readonly faqs = [
    { q: 'Why not just call the family?', a: 'A call often carries only the hospital name. With several branches in one city, that is exactly where families go wrong. NavCare sends the exact branch, ward and a map link in writing.' },
    { q: 'Can a family member see other patients?', a: 'No. Each link is tied to one patient. Staff only see patients they registered, and admins only see their own staff.' },
    { q: 'Does the family need to install anything?', a: 'No. The link opens in the phone browser, and "Get navigation" opens Google Maps.' },
    { q: 'What if the patient\'s condition changes?', a: 'Staff update the record and the family sees the new status the next time they open or refresh the link.' },
  ];

  /** Where the main call-to-action should go for the logged-in role. */
  readonly primaryAction = computed(() => {
    const role = this.sessionService.loggedInUser()?.role;
    if (role === 'ADMIN') return { label: 'Manage staff', link: '/admin/staff' };
    if (role === 'STAFF') return { label: 'Register a patient', link: '/staff/patients/new' };
    if (role) return { label: 'View patient details', link: '/user' };
    const family = globalThis.sessionStorage?.getItem('navcare.familyUrl');
    return family ? { label: 'View patient details', link: family } : { label: 'Log in', link: '/login' };
  });

  selectRole(index: number): void {
    this.activeRole.set(this.roleKeys[(index + this.roleKeys.length) % this.roleKeys.length]);
  }

  /** Arrow keys move between role tabs (standard tab pattern). */
  onRoleKey(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    this.selectRole(index + (event.key === 'ArrowRight' ? 1 : -1));
    const tabs = this.host.nativeElement.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[this.roleKeys.indexOf(this.activeRole())]?.focus();
  }

  scrollTo(id: string): void {
    this.host.nativeElement.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Fade sections in as they scroll into view. */
  ngAfterViewInit(): void {
    const items = this.host.nativeElement.querySelectorAll<HTMLElement>('.reveal');
    const reduceMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in globalThis)) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });

    items.forEach(el => observer.observe(el));
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
