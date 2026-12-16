import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ListingService } from '../../services/listing';
import { BookingService } from '../../services/booking';
import { Listing } from '../../models/listing.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html'
})
export class Checkout implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  listingService = inject(ListingService);
  bookingService = inject(BookingService);

  listing = signal<Listing | null>(null);
  checkIn = signal('');
  checkOut = signal('');
  guests = signal(1);
  step = signal<1 | 2 | 3>(1);
  loading = signal(false);
  submissionError = signal('');
  confirmationCode = signal('');

  // Form fields
  firstName = signal(''); lastName = signal('');
  email = signal(''); phone = signal('');
  cardNumber = signal(''); cardExpiry = signal(''); cardCVC = signal('');
  paymentMethod = signal<'card' | 'mobile'>('card');

  nights = computed(() => {
    if (!this.checkIn() || !this.checkOut()) return 0;
    return Math.max(0, Math.round((new Date(this.checkOut()).getTime() - new Date(this.checkIn()).getTime()) / 86400000));
  });

  pricing = computed(() => {
    const l = this.listing();
    if (!l || !this.nights()) return null;
    return this.bookingService.calculatePrice(l.pricePerNight, this.nights(), l.cleaningFee, l.serviceFeePercent);
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    const params = this.route.snapshot.queryParamMap;
    this.checkIn.set(params.get('checkIn') ?? '');
    this.checkOut.set(params.get('checkOut') ?? '');
    this.guests.set(+(params.get('guests') ?? 1));
    const listing = this.listingService.getById(id);
    if (!listing) { this.router.navigate(['/']); return; }
    this.listing.set(listing);
  }

  confirmBooking() {
    this.loading.set(true);
    this.submissionError.set('');
    const listing = this.listing();
    const pricing = this.pricing();
    if (!listing || !pricing) {
      this.loading.set(false);
      this.submissionError.set('Select valid stay dates before confirming your booking.');
      return;
    }

    this.bookingService.addBooking({
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.images[0] ?? '',
      location: `${listing.location.city}, ${listing.location.country}`,
      checkIn: new Date(this.checkIn()),
      checkOut: new Date(this.checkOut()),
      guests: this.guests(),
      nightlyRate: listing.pricePerNight,
      nights: this.nights(),
      cleaningFee: listing.cleaningFee,
      serviceFee: pricing.serviceFee,
      taxes: pricing.taxes,
      total: pricing.total,
      status: 'upcoming',
      hostName: listing.host.name,
    }).subscribe({
      next: booking => {
        this.confirmationCode.set(booking.confirmationCode);
        this.loading.set(false);
        this.step.set(3);
      },
      error: error => {
        console.error('Unable to create booking', error);
        this.submissionError.set(error.error?.message ?? 'We could not confirm your booking. Please try again.');
        this.loading.set(false);
      },
    });
  }

  formatCardNumber(val: string) {
    this.cardNumber.set(val.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim());
  }
}
