import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PropertyCard } from '../../components/property-card/property-card';
import { Listing } from '../../models/listing.model';

function landingListing(
  id: string,
  title: string,
  city: string,
  description: string,
  image: string,
  pricePerNight: number,
  rating: number,
  reviewCount: number,
): Listing {
  return {
    id,
    title,
    description,
    type: 'house',
    spaceType: 'Vacation rental',
    location: { city, country: 'Kenya', address: `${city}, Kenya`, lat: 0, lng: 0 },
    images: [image],
    pricePerNight,
    cleaningFee: 0,
    serviceFeePercent: 14,
    rating,
    reviewCount,
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 4,
    amenities: [],
    houseRules: [],
    checkIn: '3:00 PM',
    checkOut: '11:00 AM',
    host: {
      id: 'landing-showcase',
      name: 'Nestora',
      avatar: '',
      bio: '',
      joinedYear: 2026,
      rating: 0,
      reviewCount: 0,
      responseRate: 0,
      superhost: false,
    },
    instantBook: false,
    category: [],
    cancellationPolicy: 'flexible',
  };
}

const LANDING_SHOWCASE: Listing[] = [
  landingListing(
    'landing-naivasha',
    'Naivasha Lake-View Cottage',
    'Naivasha',
    'A serene cottage overlooking Lake Naivasha.',
    '/images/landing/naivasha-highlands.jpg',
    6500,
    4.9,
    49,
  ),
  landingListing(
    'landing-diani',
    'Diani Beach Bungalow – Kwale',
    'Kwale',
    "A charming bungalow close to Diani's white sand beach.",
    '/images/landing/diani-beach.jpg',
    7500,
    4.9,
    74,
  ),
  landingListing(
    'landing-nairobi',
    'Nairobi Sky Studio – Upperhill',
    'Nairobi',
    'A sleek modern studio on the 18th floor with sweeping city views.',
    '/images/landing/nairobi-bedroom.jpg',
    4500,
    4.9,
    112,
  ),
  landingListing(
    'landing-mara',
    'Maasai Mara Safari Lodge – Narok',
    'Narok',
    'An authentic safari lodge on the edge of the Mara ecosystem.',
    '/images/landing/maasai-mara.jpg',
    25000,
    5,
    88,
  ),
  landingListing(
    'landing-mombasa',
    'Mombasa Beachfront Villa – Nyali',
    'Mombasa',
    'A breezy beachfront villa with garden terrace and direct beach access.',
    '/images/landing/mombasa-villa.jpg',
    12000,
    5,
    203,
  ),
];

const LANDING_FAVORITE_IDS = [
  'landing-mara',
  'landing-mombasa',
  'landing-naivasha',
  'landing-nairobi',
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, PropertyCard, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, OnDestroy {
  router = inject(Router);

  destination = signal('');
  checkIn = signal('');
  checkOut = signal('');
  guests = signal(1);
  children = signal(0);
  featuredListings = computed<Listing[]>(() => LANDING_SHOWCASE);
  heroSlides = computed(() => this.featuredListings()
    .filter(listing => !!listing.images[0])
    .slice(0, 5)
    .map(listing => ({
      src: listing.images[0],
      caption: `${listing.title} · ${listing.location.city}`,
    })));
  guestFavorites = computed(() => LANDING_FAVORITE_IDS
    .map(id => this.featuredListings().find(listing => listing.id === id))
    .filter((listing): listing is Listing => !!listing));

  heroSlideIndex = 0;
  heroPrevIndex  = -1;
  private slideTimer: any = null;

  destinations = computed(() => {
    const destinations = new Map<string, { name: string; count: number; img: string }>();
    for (const listing of this.featuredListings()) {
      const name = listing.location.city.trim();
      const image = listing.images[0];
      if (!name || !image) continue;

      const key = name.toLowerCase();
      const existing = destinations.get(key);
      if (existing) existing.count += 1;
      else destinations.set(key, { name, count: 1, img: image });
    }
    return [...destinations.values()].sort((a, b) => b.count - a.count);
  });

  // ── Lifecycle ────────────────────────────────────────────────────────
  ngOnInit()    { this.startSlideshow(); }
  ngOnDestroy() { this.stopSlideshow();  }

  private startSlideshow() {
    this.slideTimer = setInterval(() => this.nextSlide(), 4000);
  }

  private stopSlideshow() {
    if (this.slideTimer) { clearInterval(this.slideTimer); this.slideTimer = null; }
  }

  nextSlide() {
    const slideCount = this.heroSlides().length;
    if (!slideCount) return;
    this.heroPrevIndex = this.heroSlideIndex;
    this.heroSlideIndex = (this.heroSlideIndex + 1) % slideCount;
  }

  prevSlide() {
    const slideCount = this.heroSlides().length;
    if (!slideCount) return;
    this.heroPrevIndex = this.heroSlideIndex;
    this.heroSlideIndex = (this.heroSlideIndex - 1 + slideCount) % slideCount;
  }

  goToSlide(i: number) {
    if (i < 0 || i >= this.heroSlides().length) return;
    this.heroPrevIndex = this.heroSlideIndex;
    this.heroSlideIndex = i;
    this.stopSlideshow();
    this.startSlideshow();
  }

  // ── Search ───────────────────────────────────────────────────────────
  search() {
    const guestCount = this.guests() + this.children();
    this.router.navigate(['/dashboard'], {
      queryParams: {
        destination: this.destination() || undefined,
        checkIn:     this.checkIn()     || undefined,
        checkOut:    this.checkOut()    || undefined,
        guests:      guestCount > 1 ? guestCount : undefined,
      }
    });
  }

  setDateInput(event: Event) {
    (event.target as HTMLInputElement).type = 'date';
  }

}
