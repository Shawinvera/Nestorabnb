import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService, Booking } from '../../services/booking';

@Component({
  selector: 'app-my-trips',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-trips.html',
  styleUrl: './my-trips.css',
})
export class MyTrips {
  bookingService = inject(BookingService);
  activeTab = signal<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  cancelConfirmId = signal<string | null>(null);

  get bookings(): Booking[] {
    return this.bookingService.getByStatus(this.activeTab());
  }

  cancelBooking(id: string) {
    this.bookingService.cancelBooking(id);
    this.cancelConfirmId.set(null);
  }

  tabs: Array<{ key: 'upcoming' | 'completed' | 'cancelled', label: string, icon: string }> = [
    { key: 'upcoming', label: 'Upcoming', icon: '✈️' },
    { key: 'completed', label: 'Past trips', icon: '🏠' },
    { key: 'cancelled', label: 'Cancelled', icon: '❌' },
  ];
}
