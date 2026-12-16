import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  location: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  nightlyRate: number;
  nights: number;
  cleaningFee: number;
  serviceFee: number;
  taxes: number;
  total: number;
  status: 'upcoming' | 'completed' | 'cancelled';
  confirmationCode: string;
  hostName: string;
}

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private _bookings = signal<Booking[]>([]);

  bookings = this._bookings.asReadonly();

  constructor() {
    const savedUser = localStorage.getItem('nestora_user');
    const userId = savedUser ? JSON.parse(savedUser).id : null;
    if (!userId) return;
    this.http.get<Booking[]>('/api/bookings', { params: { userId } }).subscribe({
      next: bookings => this._bookings.set(bookings),
      error: error => console.error('Unable to load bookings', error),
    });
  }

  getByStatus(status: Booking['status']): Booking[] {
    return this._bookings().filter(b => b.status === status);
  }

  addBooking(booking: Omit<Booking, 'id' | 'confirmationCode'>): Observable<Booking> {
    const savedUser = localStorage.getItem('nestora_user');
    const userId = savedUser ? JSON.parse(savedUser).id : null;
    return this.http.post<Booking>('/api/bookings', {
      ...booking,
      checkIn: booking.checkIn.toISOString().slice(0, 10),
      checkOut: booking.checkOut.toISOString().slice(0, 10),
      userId,
    }).pipe(tap(created => this._bookings.update(list => [created, ...list])));
  }

  cancelBooking(id: string): void {
    this.http.patch<Booking>(`/api/bookings/${id}/cancel`, {}).subscribe({
      next: updated => this._bookings.update(list => list.map(booking => booking.id === id ? updated : booking)),
      error: error => console.error('Unable to cancel booking', error),
    });
  }

  calculatePrice(nightlyRate: number, nights: number, cleaningFee: number, serviceFeePercent: number) {
    const subtotal = nightlyRate * nights;
    const serviceFee = Math.round(subtotal * serviceFeePercent / 100);
    const taxes = Math.round((subtotal + cleaningFee + serviceFee) * 0.08);
    const total = subtotal + cleaningFee + serviceFee + taxes;
    return { subtotal, serviceFee, taxes, total };
  }
}
