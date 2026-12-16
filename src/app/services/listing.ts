import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Listing, Review, SearchFilters } from '../models/listing.model';

@Injectable({ providedIn: 'root' })
export class ListingService {
  private http = inject(HttpClient);
  private listings = signal<Listing[]>([]);
  private savedIds = signal<Set<string>>(new Set());

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.http.get<Listing[]>('/api/listings').subscribe({
      next: listings => this.listings.set(listings),
      error: error => console.error('Unable to load listings', error),
    });
  }

  getAll(): Listing[] { return this.listings(); }

  getById(id: string): Listing | undefined {
    return this.listings().find(listing => listing.id === id);
  }

  search(filters: Partial<SearchFilters>): Listing[] {
    let params = new HttpParams();
    if (filters.destination) params = params.set('destination', filters.destination);
    if (filters.minPrice) params = params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params = params.set('maxPrice', filters.maxPrice);
    if (filters.bedrooms) params = params.set('bedrooms', filters.bedrooms);
    if (filters.minRating) params = params.set('minRating', filters.minRating);
    if (filters.propertyType?.length) params = params.set('propertyType', filters.propertyType.join(','));
    if (filters.category) params = params.set('category', filters.category);

    const results = this.listings().filter(listing => {
      if (filters.destination) {
        const query = filters.destination.toLowerCase();
        if (!listing.location.city.toLowerCase().includes(query)
          && !listing.location.country.toLowerCase().includes(query)
          && !listing.title.toLowerCase().includes(query)) return false;
      }
      if (filters.minPrice && listing.pricePerNight < filters.minPrice) return false;
      if (filters.maxPrice && listing.pricePerNight > filters.maxPrice) return false;
      if (filters.propertyType?.length && !filters.propertyType.includes(listing.type)) return false;
      if (filters.bedrooms && listing.bedrooms < filters.bedrooms) return false;
      if (filters.minRating && listing.rating < filters.minRating) return false;
      if (filters.category && filters.category !== 'all' && !listing.category.includes(filters.category)) return false;
      return true;
    });

    this.http.get<Listing[]>('/api/listings/search', { params }).subscribe({
      next: listings => this.listings.set(listings),
      error: error => console.error('Unable to search listings', error),
    });
    return results;
  }

  getReviews(_listingId: string): Review[] { return []; }
  getFeatured(): Listing[] { return this.listings(); }

  toggleSaved(id: string): void {
    const current = new Set(this.savedIds());
    const adding = !current.has(id);
    adding ? current.add(id) : current.delete(id);
    this.savedIds.set(current);
    const savedUser = localStorage.getItem('nestora_user');
    const userId = savedUser ? JSON.parse(savedUser).id : null;
    if (!userId) return;
    const request = adding
      ? this.http.put(`/api/wishlist/${userId}/${id}`, {})
      : this.http.delete(`/api/wishlist/${userId}/${id}`);
    request.subscribe({ error: error => console.error('Unable to update wishlist', error) });
  }

  isSaved(id: string): boolean { return this.savedIds().has(id); }
  getSaved(): Listing[] { return this.listings().filter(listing => this.savedIds().has(listing.id)); }
}
