export interface Listing {
  id: string;
  title: string;
  description: string;
  type: string;
  spaceType?: string;
  location: {
    city: string;
    country: string;
    address: string;
    lat: number;
    lng: number;
  };
  images: string[];
  pricePerNight: number;
  cleaningFee: number;
  serviceFeePercent: number;
  rating: number;
  reviewCount: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  services?: string[];
  houseRules: string[];
  checkIn: string;
  checkOut: string;
  host: Host;
  instantBook: boolean;
  category: string[];
  highlights?: string[];
  safetyDetails?: string[];
  beds?: number;
  cancellationPolicy: 'flexible' | 'moderate' | 'strict';
}

export interface Host {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  joinedYear: number;
  rating: number;
  reviewCount: number;
  responseRate: number;
  superhost: boolean;
}

export interface Review {
  id: string;
  guestName: string;
  guestAvatar: string;
  date: string;
  rating: number;
  comment: string;
}

export interface SearchFilters {
  destination: string;
  checkIn: Date | null;
  checkOut: Date | null;
  guests: number;
  minPrice: number;
  maxPrice: number;
  propertyType: string[];
  bedrooms: number;
  amenities: string[];
  minRating: number;
  category: string;
}
