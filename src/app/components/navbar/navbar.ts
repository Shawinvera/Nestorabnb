import { Component, computed, inject, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { BackButton } from '../back-button/back-button';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

type GuestCategory = 'adults' | 'children' | 'infants' | 'pets';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, BackButton],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  auth     = inject(AuthService);
  router   = inject(Router);
  scrolled = signal(false);
  menuOpen = signal(false);
  notificationsOpen = signal(false);
  menuNotice = signal('');
  activeSearchPanel = signal<'destination' | 'dates' | 'guests' | null>(null);
  destination = signal('');
  selectedStartDate = signal('');
  selectedEndDate = signal('');
  calendarMonth = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  dateMode = signal<'dates' | 'flexible'>('dates');
  flexibleDateRange = signal('');
  guestCounts = signal({ adults: 0, children: 0, infants: 0, pets: 0 });

  // Track current URL reactively
  private currentUrl = signal(this.router.url);

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd)
    ).subscribe(e => this.currentUrl.set(e.urlAfterRedirects));
  }

  // True when on the landing page — hides tabs and search row
  isLandingPage = computed(() => {
    const url = this.currentUrl();
    return url === '/' || url === '';
  });

  // Third search field adapts per page
  thirdFieldLabel = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/services'))    return 'Type of service';
    if (url.startsWith('/experiences')) return 'Who';
    return 'Who';
  });

  thirdFieldValue = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/services')) return this.guestSummary() || 'Add service';
    return this.guestSummary() || 'Add guests';
  });

  weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  suggestedDestinations = [
    { name: 'Nearby',                detail: 'Find what is around you',    icon: '\u27A4', color: 'blue'  },
    { name: 'Nairobi, Kenya',         detail: 'For sights like Uhuru Park', icon: '\u2302', color: 'coral' },
    { name: 'Mombasa, Kenya',         detail: 'For its seaside allure',      icon: '\u2301', color: 'pink'  },
    { name: 'Cape Town, South Africa',detail: 'For nature-lovers',           icon: '\u25A6', color: 'green' },
  ];

  guestCategories: { key: GuestCategory; label: string; detail: string }[] = [
    { key: 'adults',   label: 'Adults',   detail: 'Ages 13 or above' },
    { key: 'children', label: 'Children', detail: 'Ages 2 \u2013 12'  },
    { key: 'infants',  label: 'Infants',  detail: 'Under 2'           },
    { key: 'pets',     label: 'Pets',     detail: ''                   },
  ];

  categoryTabs = [
    { key: 'all',         label: 'All',        icon: '\uD83C\uDF0D', route: '/dashboard'   },
    { key: 'homes',       label: 'Homes',       icon: '\uD83C\uDFE0', route: '/homes'       },
    { key: 'hotels',      label: 'Hotels',      icon: '\uD83C\uDFE8', route: '/hotels'      },
    { key: 'experiences', label: 'Experiences', icon: '\uD83C\uDF88', route: '/experiences' },
    { key: 'services',    label: 'Services',    icon: '\uD83D\uDD14', route: '/services'    },
  ];

  calendarMonths = computed(() => {
    const base = this.calendarMonth();
    return [0, 1].map(offset => {
      const month = new Date(base.getFullYear(), base.getMonth() + offset, 1);
      const days: (Date | null)[] = Array(month.getDay()).fill(null);
      const totalDays = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      for (let day = 1; day <= totalDays; day++) {
        days.push(new Date(month.getFullYear(), month.getMonth(), day));
      }
      return { month, days };
    });
  });

  filteredDestinations = computed(() => {
    const query = this.destination().trim().toLowerCase();
    return this.suggestedDestinations.filter(item =>
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.detail.toLowerCase().includes(query)
    );
  });

  dateSummary = computed(() => {
    if (this.flexibleDateRange()) return this.flexibleDateRange();
    const start = this.selectedStartDate();
    const end   = this.selectedEndDate();
    if (start && end) return `${this.formatDate(start)} \u2013 ${this.formatDate(end)}`;
    if (start) return this.formatDate(start);
    return '';
  });

  guestSummary = computed(() => {
    const { adults, children, infants, pets } = this.guestCounts();
    const total = adults + children + infants;
    const parts: string[] = [];
    if (total) parts.push(`${total} guest${total === 1 ? '' : 's'}`);
    if (pets)  parts.push(`${pets} pet${pets === 1 ? '' : 's'}`);
    return parts.join(', ');
  });

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 20); }

  toggleMenu() {
    this.menuOpen.update(open => !open);
    this.notificationsOpen.set(false);
    this.menuNotice.set('');
  }

  closeMenu() {
    this.menuOpen.set(false);
    this.notificationsOpen.set(false);
    this.menuNotice.set('');
  }

  showMenuNotice(message: string) {
    this.notificationsOpen.set(false);
    this.menuNotice.set(message);
  }

  @HostListener('document:keydown.escape')
  closeMenuOnEscape() {
    if (this.menuOpen()) this.closeMenu();
  }

  @HostListener('document:click', ['$event'])
  closeSearchPanelOnOutsideClick(event: Event) {
    if (!(event.target as HTMLElement).closest('.ab-search-row')) {
      this.activeSearchPanel.set(null);
    }
  }

  selectDestination(dest: string) {
    this.destination.set(dest === 'Nearby' ? '' : dest);
    this.activeSearchPanel.set(null);
  }

  updateGuestCount(category: GuestCategory, change: number) {
    this.guestCounts.update(counts => ({
      ...counts,
      [category]: Math.max(0, counts[category] + change),
    }));
  }

  changeCalendarMonth(change: number) {
    this.calendarMonth.update(m => new Date(m.getFullYear(), m.getMonth() + change, 1));
  }

  isPastDate(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  }

  isSelectedDate(date: Date): boolean {
    const v = this.toDateValue(date);
    return v === this.selectedStartDate() || v === this.selectedEndDate();
  }

  isInDateRange(date: Date): boolean {
    const v = this.toDateValue(date);
    return !!this.selectedStartDate() && !!this.selectedEndDate()
      && v > this.selectedStartDate() && v < this.selectedEndDate();
  }

  selectDate(date: Date) {
    const v = this.toDateValue(date);
    this.flexibleDateRange.set('');
    if (!this.selectedStartDate() || this.selectedEndDate() || v < this.selectedStartDate()) {
      this.selectedStartDate.set(v);
      this.selectedEndDate.set('');
      return;
    }
    this.selectedEndDate.set(v);
    this.activeSearchPanel.set(null);
  }

  formatDate(value: string): string {
    if (!value) return '';
    return new Date(`${value}T00:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' });
  }

  private toDateValue(date: Date): string {
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${m}-${d}`;
  }

  search() {
    const counts = this.guestCounts();
    const totalGuests = counts.adults + counts.children + counts.infants;
    this.activeSearchPanel.set(null);
    this.router.navigate(['/dashboard'], {
      queryParams: {
        destination: this.destination() || undefined,
        checkIn:  this.selectedStartDate() || undefined,
        checkOut: this.selectedEndDate()   || undefined,
        guests:   totalGuests || undefined,
        pets:     counts.pets || undefined,
      },
    });
  }

  logout() {
    this.auth.logout();
    this.closeMenu();
    this.router.navigate(['/']);
  }
}
