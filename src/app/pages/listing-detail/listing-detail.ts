import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ListingService } from '../../services/listing';
import { BookingService } from '../../services/booking';
import { RatingStars } from '../../components/rating-stars/rating-stars';
import { LeafletMap, MapPin } from '../../components/leaflet-map/leaflet-map';
import { Listing, Review } from '../../models/listing.model';

@Component({
  selector: 'app-listing-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RatingStars, LeafletMap],
  templateUrl: './listing-detail.html',
  styleUrl: './listing-detail.css'
})
export class ListingDetail implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  listingService = inject(ListingService);
  bookingService = inject(BookingService);

  listing = signal<Listing | null>(null);
  reviews = signal<Review[]>([]);
  currentImage = signal(0);
  galleryOpen = signal(false);
  checkIn = signal('');
  checkOut = signal('');
  guests = signal(1);
  showAllAmenities = signal(false);
  showAllReviews = signal(false);

  nights = computed(() => {
    if (!this.checkIn() || !this.checkOut()) return 0;
    const diff = new Date(this.checkOut()).getTime() - new Date(this.checkIn()).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  });

  pricing = computed(() => {
    const l = this.listing();
    if (!l || !this.nights()) return null;
    return this.bookingService.calculatePrice(l.pricePerNight, this.nights(), l.cleaningFee, l.serviceFeePercent);
  });

  amenitiesShown = computed(() => {
    const a = this.listing()?.amenities ?? [];
    return this.showAllAmenities() ? a : a.slice(0, 8);
  });

  reviewsShown = computed(() => {
    const r = this.reviews();
    return this.showAllReviews() ? r : r.slice(0, 4);
  });

  mapPins = computed<MapPin[]>(() => {
    const listing = this.listing();
    return listing ? [{
      id: listing.id,
      lat: listing.location.lat,
      lng: listing.location.lng,
      label: listing.location.city,
    }] : [];
  });

  mapCenter = computed<[number, number]>(() => {
    const listing = this.listing();
    return listing ? [listing.location.lat, listing.location.lng] : [-0.0236, 37.9062];
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id') ?? '';
      const listing = this.listingService.getById(id);
      if (!listing) { this.router.navigate(['/']); return; }
      this.listing.set(listing);
      this.reviews.set(this.listingService.getReviews(id));
    });
  }

  get isSaved() { return this.listingService.isSaved(this.listing()?.id ?? ''); }
  toggleSave() { if (this.listing()) this.listingService.toggleSaved(this.listing()!.id); }

  scrollToAvailability() {
    document.getElementById('availability')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  scrollToLocation() {
    document.getElementById('property-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  openMap() {
    const listing = this.listing();
    if (!listing) return;

    const { lat, lng } = listing.location;
    const mapUrl = new URL('https://www.openstreetmap.org/');
    mapUrl.searchParams.set('mlat', String(lat));
    mapUrl.searchParams.set('mlon', String(lng));
    mapUrl.hash = `map=15/${lat}/${lng}`;
    window.open(mapUrl.toString(), '_blank', 'noopener,noreferrer');
  }

  reserve() {
    const l = this.listing();
    if (!l || !this.checkIn() || !this.checkOut()) return;
    this.router.navigate(['/checkout', l.id], {
      queryParams: { checkIn: this.checkIn(), checkOut: this.checkOut(), guests: this.guests() }
    });
  }

  amenityIcon(amenity: string): string {
    const icons: Record<string, string> = {
      'Wi-Fi': '📶', 'Pool': '🏊', 'Kitchen': '🍳', 'Parking': '🅿️',
      'Air conditioning': '❄️', 'Hot tub': '♨️', 'BBQ': '🔥', 'Gym': '💪',
      'Workspace': '💻', 'Fireplace': '🔥', 'Sauna': '🧖', 'Garden': '🌿',
      'Breakfast included': '🍳', 'Daily cleaning': '🧹', 'Ski-in/ski-out': '⛷️',
      'Forest access': '🌲', 'Caldera view': '🌅',
    };
    return icons[amenity] ?? '✓';
  }
}
