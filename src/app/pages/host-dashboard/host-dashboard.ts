import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LeafletMap, MapPin } from '../../components/leaflet-map/leaflet-map';
import { AuthService } from '../../services/auth';
import { ListingService } from '../../services/listing';
import { Listing } from '../../models/listing.model';
import { BackButton } from '../../components/back-button/back-button';

interface HostDraft {
  addressSearch: string;
  buildingName: string;
  streetAddress: string;
  unit: string;
  city: string;
  region: string;
  country: string;
  postalCode: string;
  residentialAddress: string;
  lat: number;
  lng: number;
  propertyType: string;
  spaceType: string;
  guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  services: string[];
  title: string;
  highlights: string[];
  description: string;
  instantBook: boolean;
  price: number;
  newListingPromotion: boolean;
  lastMinuteDiscount: number;
  weeklyDiscount: number;
  safetyDetails: string[];
}

type CountField = 'guests' | 'bedrooms' | 'beds' | 'bathrooms';

const EMPTY_DRAFT: HostDraft = {
  addressSearch: '',
  buildingName: '',
  streetAddress: '',
  unit: '',
  city: '',
  region: '',
  country: 'Kenya',
  postalCode: '',
  residentialAddress: '',
  lat: -1.2921,
  lng: 36.8219,
  propertyType: '',
  spaceType: '',
  guests: 4,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  amenities: [],
  services: [],
  title: '',
  highlights: [],
  description: '',
  instantBook: false,
  price: 4500,
  newListingPromotion: true,
  lastMinuteDiscount: 5,
  weeklyDiscount: 10,
  safetyDetails: [],
};

const CITY_COORDINATES: Record<string, [number, number]> = {
  Nairobi: [-1.2921, 36.8219],
  Mombasa: [-4.0435, 39.6682],
  Nakuru: [-0.3031, 36.08],
  Naivasha: [-0.7167, 36.431],
  Kisumu: [-0.0917, 34.768],
  Nanyuki: [0.0167, 37.0722],
  Lamu: [-2.2694, 40.9023],
  Diani: [-4.3167, 39.5667],
};

@Component({
  selector: 'app-host-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, LeafletMap, RouterLink, BackButton],
  templateUrl: './host-dashboard.html',
  styleUrl: './host-dashboard.css',
})
export class HostDashboard {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly listingService = inject(ListingService);
  private readonly draftKey = 'nestora_host_listing_draft';

  readonly showListingModal = signal(false);
  readonly showHelp = signal(false);
  readonly showAddressSuggestions = signal(false);
  readonly publishing = signal(false);
  readonly finished = signal(false);
  readonly hasSavedDraft = signal(false);
  readonly error = signal('');
  readonly createdListing = signal<Listing | null>(null);

  draft: HostDraft = { ...EMPTY_DRAFT, amenities: [], services: [], highlights: [], safetyDetails: [] };
  photoFiles: File[] = [];
  photoPreviews: string[] = [];
  serviceNameInput = '';

  readonly propertyTypes = [
    { label: 'House', value: 'house', icon: '⌂' },
    { label: 'Apartment', value: 'apartment', icon: '▥' },
    { label: 'Barn', value: 'barn', icon: '⌂' },
    { label: 'Bed & breakfast', value: 'bed-and-breakfast', icon: '☕' },
    { label: 'Boat', value: 'boat', icon: '⛵' },
    { label: 'Cabin', value: 'cabin', icon: '⌂' },
    { label: 'Camper/RV', value: 'camper-rv', icon: '▣' },
    { label: 'Castle', value: 'castle', icon: '♜' },
    { label: 'Guesthouse', value: 'guesthouse', icon: '⌂' },
  ];

  readonly spaceTypes = [
    { value: 'entire-place', title: 'An entire place', description: 'Guests have the whole place to themselves.', icon: '⌂' },
    { value: 'private-room', title: 'A room', description: 'Guests have their own room in a home, plus access to shared spaces.', icon: '▯' },
    { value: 'shared-room', title: 'A shared room in a hostel', description: 'Guests share a room in a professionally managed place.', icon: '⌂' },
  ];

  readonly amenityGroups = [
    { title: 'Popular', items: ['Wi-Fi', 'Kitchen', 'Free parking', 'Air conditioning', 'Washer', 'Dedicated workspace'] },
    { title: 'Bathroom', items: ['Hot water', 'Essentials', 'Hair dryer', 'Shampoo'] },
    { title: 'Entertainment', items: ['TV', 'Sound system', 'Books'] },
    { title: 'Family and outdoors', items: ['Cot', 'Patio', 'Garden', 'BBQ grill', 'Pool'] },
  ];

  readonly highlights = ['Peaceful', 'Unique', 'Family-friendly', 'Stylish', 'Central', 'Spacious'];
  readonly safetyOptions = [
    { label: 'Exterior security camera present', value: 'Exterior security camera' },
    { label: 'Noise decibel monitor present', value: 'Noise monitor' },
    { label: 'Weapons on the property', value: 'Weapons on property' },
  ];
  readonly counterItems: { label: string; key: CountField }[] = [
    { label: 'Overnight guests', key: 'guests' },
    { label: 'Bedrooms', key: 'bedrooms' },
    { label: 'Beds', key: 'beds' },
    { label: 'Bathrooms', key: 'bathrooms' },
  ];
  readonly locations = [
    { city: 'Nairobi', country: 'Kenya', subtitle: 'Nairobi County' },
    { city: 'Mombasa', country: 'Kenya', subtitle: 'Coastal Kenya' },
    { city: 'Nakuru', country: 'Kenya', subtitle: 'Nakuru County' },
    { city: 'Naivasha', country: 'Kenya', subtitle: 'Nakuru County' },
    { city: 'Kisumu', country: 'Kenya', subtitle: 'Lake Victoria' },
    { city: 'Nanyuki', country: 'Kenya', subtitle: 'Laikipia County' },
    { city: 'Lamu', country: 'Kenya', subtitle: 'Lamu Island' },
    { city: 'Diani', country: 'Kenya', subtitle: 'Kwale County' },
  ];

  readonly helpItems = [
    { question: 'How long does it take to create a listing?', answer: 'Most hosts finish in about 10–15 minutes. You can save your progress and return whenever you like.' },
    { question: 'Can I change these details later?', answer: 'Yes. You can edit your listing, photos, availability, and pricing after publishing.' },
    { question: 'Who can see my address?', answer: 'Guests see the approximate map location before booking. Your full street address is shared only after a reservation is confirmed.' },
    { question: 'What photos should I upload?', answer: 'Add at least five clear, well-lit photos. Show the bedrooms, living spaces, kitchen, bathrooms, and any standout features.' },
    { question: 'What happens when I publish?', answer: 'Your listing is saved for review. You can return to your host dashboard to manage it.' },
  ];

  constructor() {
    this.restoreDraft();
  }

  get matchingLocations() {
    const query = this.draft.addressSearch.trim().toLowerCase();
    return this.locations.filter(location =>
      `${location.city} ${location.country} ${location.subtitle}`.toLowerCase().includes(query)
    );
  }

  mapCenter(): [number, number] {
    return [this.draft.lat, this.draft.lng];
  }

  mapPins(): MapPin[] {
    return [{ lat: this.draft.lat, lng: this.draft.lng, label: 'Your place', id: 'listing' }];
  }

  selectLocation(location: { city: string; country: string }) {
    this.draft.city = location.city;
    this.draft.country = location.country;
    this.draft.addressSearch = `${location.city}, ${location.country}`;
    this.draft.lat = CITY_COORDINATES[location.city]?.[0] ?? EMPTY_DRAFT.lat;
    this.draft.lng = CITY_COORDINATES[location.city]?.[1] ?? EMPTY_DRAFT.lng;
    this.showAddressSuggestions.set(false);
    this.persistDraft();
  }

  updateMapLocation() {
    const coordinates = CITY_COORDINATES[this.draft.city];
    if (coordinates) [this.draft.lat, this.draft.lng] = coordinates;
    this.persistDraft();
  }

  selectPropertyType(value: string) {
    this.draft.propertyType = value;
    this.persistDraft();
  }

  selectSpaceType(value: string) {
    this.draft.spaceType = value;
    this.persistDraft();
  }

  changeCount(field: CountField, delta: number) {
    const minimum = field === 'guests' || field === 'beds' ? 1 : 0;
    this.draft[field] = Math.max(minimum, Math.min(20, this.draft[field] + delta));
    this.persistDraft();
  }

  toggleItem(field: 'amenities' | 'highlights' | 'safetyDetails', item: string, limit = 0) {
    const selected = this.draft[field];
    if (selected.includes(item)) {
      this.draft[field] = selected.filter(value => value !== item);
    } else if (limit === 0 || selected.length < limit) {
      this.draft[field] = [...selected, item];
    } else {
      this.error.set(`Choose up to ${limit} options.`);
      return;
    }
    this.error.set('');
    this.persistDraft();
  }

  addService() {
    const name = this.serviceNameInput.trim();
    if (!name) {
      this.error.set('Enter a service name first.');
      return;
    }
    if (this.draft.services.some(service => service.toLowerCase() === name.toLowerCase())) {
      this.error.set('That service has already been added.');
      return;
    }

    this.draft.services = [...this.draft.services, name];
    this.serviceNameInput = '';
    this.error.set('');
    this.persistDraft();
  }

  removeService(serviceName: string) {
    this.draft.services = this.draft.services.filter(service => service !== serviceName);
    this.error.set('');
    this.persistDraft();
  }

  onPhotoSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.error.set('');
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        this.error.set('Please choose JPG, PNG, or WebP photos.');
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        this.error.set('Each photo must be 8 MB or smaller.');
        continue;
      }
      if (this.photoFiles.length >= 10) {
        this.error.set('You can add up to 10 photos.');
        break;
      }
      this.photoFiles.push(file);
      this.photoPreviews.push(URL.createObjectURL(file));
    }
  }

  removePhoto(index: number) {
    URL.revokeObjectURL(this.photoPreviews[index]);
    this.photoFiles.splice(index, 1);
    this.photoPreviews.splice(index, 1);
  }

  openListingModal() {
    this.error.set('');
    this.showListingModal.set(true);
  }

  saveAndExit() {
    this.persistDraft();
    this.showListingModal.set(false);
  }

  publish() {
    this.error.set('');
    const invalid = this.validateDraft();
    if (invalid) {
      this.error.set(invalid.message);
      const section = document.getElementById(`listing-section-${invalid.section}`);
      const modalBody = section?.closest('.listing-modal-body');
      if (section instanceof HTMLElement && modalBody instanceof HTMLElement) {
        const top = modalBody.scrollTop + section.getBoundingClientRect().top - modalBody.getBoundingClientRect().top;
        modalBody.scrollTo({ top, behavior: 'smooth' });
      }
      return;
    }
    if (!this.auth.user()) {
      this.error.set('Please sign in again before publishing your listing.');
      return;
    }

    const listing = {
      title: this.draft.title.trim(),
      description: this.draft.description.trim(),
      type: this.draft.propertyType,
      spaceType: this.draft.spaceType,
      city: this.draft.city.trim(),
      country: this.draft.country.trim(),
      address: [this.draft.buildingName, this.draft.streetAddress, this.draft.unit].filter(Boolean).join(', '),
      buildingName: this.draft.buildingName.trim(),
      unit: this.draft.unit.trim(),
      region: this.draft.region.trim(),
      postalCode: this.draft.postalCode.trim(),
      lat: this.draft.lat,
      lng: this.draft.lng,
      residentialAddress: this.draft.residentialAddress.trim(),
      pricePerNight: this.draft.price,
      cleaningFee: 0,
      serviceFeePercent: 14,
      bedrooms: this.draft.bedrooms,
      beds: this.draft.beds,
      bathrooms: this.draft.bathrooms,
      maxGuests: this.draft.guests,
      amenities: this.draft.amenities,
      services: this.draft.services,
      houseRules: [],
      category: [],
      highlights: this.draft.highlights,
      safetyDetails: this.draft.safetyDetails,
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      instantBook: this.draft.instantBook,
      cancellationPolicy: 'flexible',
      newListingPromotion: this.draft.newListingPromotion,
      lastMinuteDiscount: this.draft.lastMinuteDiscount,
      weeklyDiscount: this.draft.weeklyDiscount,
    };

    const body = new FormData();
    body.append('listing', new Blob([JSON.stringify(listing)], { type: 'application/json' }));
    this.photoFiles.forEach(file => body.append('images', file, file.name));
    this.publishing.set(true);
    this.http.post<Listing>('/api/listings', body).subscribe({
      next: created => {
        this.createdListing.set(created);
        this.listingService.refresh();
        this.finished.set(true);
        this.showListingModal.set(false);
        this.hasSavedDraft.set(false);
        localStorage.removeItem(this.draftKey);
        this.publishing.set(false);
        this.photoPreviews.forEach(url => URL.revokeObjectURL(url));
        this.photoFiles = [];
        this.photoPreviews = [];
      },
      error: (error: HttpErrorResponse) => {
        this.publishing.set(false);
        if (error.status === 401) {
          this.error.set('Your sign-in session expired. Sign in again, then publish your saved listing.');
        } else if (error.status === 413) {
          this.error.set('The photos are too large. Use smaller photos and try again.');
        } else {
          this.error.set(error.error?.message ?? 'We could not publish your listing. Please try again.');
        }
      },
    });
  }

  startAnotherListing() {
    this.draft = { ...EMPTY_DRAFT, amenities: [], services: [], highlights: [], safetyDetails: [] };
    this.serviceNameInput = '';
    this.finished.set(false);
    this.createdListing.set(null);
    this.showListingModal.set(true);
  }

  private validateDraft(): { section: number; message: string } | null {
    const errors: { section: number; message: string; invalid: boolean }[] = [
      { section: 0, message: 'Choose a nearby city or enter your location.', invalid: !this.draft.city.trim() },
      { section: 1, message: 'Enter a street address and city to continue.', invalid: !this.draft.streetAddress.trim() || !this.draft.city.trim() },
      { section: 2, message: 'Choose the type of place you are listing.', invalid: !this.draft.propertyType },
      { section: 3, message: 'Choose the space guests will have.', invalid: !this.draft.spaceType },
      { section: 5, message: 'Your place must accommodate at least one guest.', invalid: this.draft.guests < 1 },
      { section: 7, message: `Add at least 5 photos to continue (${this.photoFiles.length}/5 added).`, invalid: this.photoFiles.length < 5 },
      { section: 8, message: 'Enter a title between 5 and 50 characters.', invalid: this.draft.title.trim().length < 5 || this.draft.title.length > 50 },
      { section: 10, message: 'Add a little more detail (at least 30 characters).', invalid: this.draft.description.trim().length < 30 },
      { section: 12, message: 'Enter a nightly price greater than zero.', invalid: this.draft.price <= 0 },
      { section: 15, message: 'Enter your residential address to meet host verification requirements.', invalid: !this.draft.residentialAddress.trim() },
    ];
    const firstError = errors.find(error => error.invalid);
    return firstError ? { section: firstError.section, message: firstError.message } : null;
  }

  private persistDraft() {
    localStorage.setItem(this.draftKey, JSON.stringify({ draft: this.draft }));
    this.hasSavedDraft.set(true);
  }

  private restoreDraft() {
    const saved = localStorage.getItem(this.draftKey);
    if (!saved) return;
    try {
      const state = JSON.parse(saved) as { draft?: Partial<HostDraft> };
      if (state.draft) this.draft = { ...this.draft, ...state.draft };
      this.hasSavedDraft.set(!!state.draft);
    } catch (error) {
      console.error('Could not restore the saved host listing draft', error);
      localStorage.removeItem(this.draftKey);
    }
  }
}
