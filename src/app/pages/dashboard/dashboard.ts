import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ListingService } from '../../services/listing';
import { Listing } from '../../models/listing.model';

interface ChatMessage {
  sender: 'assistant' | 'guest';
  text: string;
  listings?: Listing[];
}

export interface DashCard {
  id: string;
  img: string;
  title: string;
  subtitle: string;
  rating?: number;
  badge?: string;
  saved?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl:    './dashboard.css'
})
export class Dashboard implements OnInit {
  route = inject(ActivatedRoute);
  listingService = inject(ListingService);

  destination = signal('');
  checkIn = signal('');
  checkOut = signal('');
  guests = signal(1);
  chatOpen = signal(false);
  chatInput = signal('');
  chatMessages = signal<ChatMessage[]>([
    { sender: 'assistant', text: 'Hi! I can help you find a stay, book a trip, or start hosting.' },
  ]);

  hasSearch = computed(() =>
    !!this.destination().trim() || !!this.checkIn() || !!this.checkOut() || this.guests() > 1
  );

  searchLabel = computed(() => [
    this.destination().trim(),
    this.checkIn() && this.checkOut() ? `${this.checkIn()} – ${this.checkOut()}` : '',
    this.guests() > 1 ? `${this.guests()} guests` : '',
  ].filter(Boolean).join(' · '));

  searchResults = computed(() => {
    const terms = this.destination().toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const guestCount = this.guests();

    return this.listingService.getAll().filter(listing => {
      const searchableText = [
        listing.title,
        listing.description,
        listing.type,
        listing.spaceType,
        listing.location.city,
        listing.location.country,
        listing.location.address,
        ...listing.category,
      ].filter(Boolean).join(' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ');

      return listing.maxGuests >= guestCount && terms.every(term => searchableText.includes(term));
    });
  });

  ngOnInit() {
    this.route.queryParamMap.subscribe(params => {
      this.destination.set(params.get('destination') ?? '');
      this.checkIn.set(params.get('checkIn') ?? '');
      this.checkOut.set(params.get('checkOut') ?? '');
      const guestCount = Number(params.get('guests'));
      this.guests.set(Number.isInteger(guestCount) && guestCount > 0 ? guestCount : 1);
    });
  }

  weekendGetaways = computed<DashCard[]>(() =>
    this.listingService.getAll().map(listing => this.toDashCard(listing))
  );

  mombasaHomes = computed(() => this.staysInLocation('mombasa'));
  dianiHomes = computed(() => this.staysInLocation('diani'));
  naivashaWeekend = computed(() => this.staysInLocation('naivasha'));
  nairobiHomes = computed(() => this.staysInLocation('nairobi'));

  private toDashCard(listing: Listing): DashCard {
    return {
      id: listing.id,
      img: listing.images[0] ?? '',
      title: listing.title,
      subtitle: `KSh ${listing.pricePerNight.toLocaleString()} / night`,
      rating: listing.rating,
      badge: listing.instantBook ? 'Instant book' : '',
      saved: this.listingService.isSaved(listing.id),
    };
  }

  private staysInLocation(location: string): DashCard[] {
    return this.listingService.getAll()
      .filter(listing => `${listing.location.city} ${listing.location.address}`
        .toLowerCase().includes(location))
      .map(listing => this.toDashCard(listing));
  }

  scroll(row: HTMLDivElement, dir: 1 | -1) {
    row.scrollBy({ left: dir * 640, behavior: 'smooth' });
  }

  toggleSaved(card: DashCard) { card.saved = !card.saved; }

  sendChatMessage(prompt = this.chatInput()) {
    const text = prompt.trim();
    if (!text) return;

    this.chatMessages.update(messages => [...messages, { sender: 'guest', text }]);
    this.chatInput.set('');
    this.chatMessages.update(messages => [...messages, this.createChatReply(text)]);
  }

  private createChatReply(message: string): ChatMessage {
    const query = message.toLowerCase();

    if (/\b(host|hosting|publish a listing|create a listing)\b/.test(query)) {
      return {
        sender: 'assistant',
        text: 'Choose “Become a host” to create a listing. Add your place details and photos, then publish it for guests to discover.',
      };
    }

    if (/\b(book|booking|reserve|reservation|check.?in)\b/.test(query)) {
      return {
        sender: 'assistant',
        text: 'Open a stay to review its details and availability, then choose your dates to continue. Your bookings appear in My trips.',
      };
    }

    if (/\b(service|services|amenity|amenities)\b/.test(query)) {
      return {
        sender: 'assistant',
        text: 'Browse the Services tab for extras offered by hosts. Services added to published listings appear there automatically.',
      };
    }

    const listings = this.listingService.getAll();
    const words = query.split(/[^a-z0-9]+/).filter(word => word.length > 2);
    const matches = listings.filter(listing => {
      const searchable = `${listing.title} ${listing.location.city} ${listing.location.country}`.toLowerCase();
      return words.some(word => searchable.includes(word));
    });
    const wantsStay = /\b(stay|stays|home|homes|place|places|find|search|recommend|available|availability)\b/.test(query);

    if (wantsStay || matches.length) {
      const results = (matches.length ? matches : listings).slice(0, 3);
      if (!results.length) {
        return {
          sender: 'assistant',
          text: 'There are no published stays to recommend right now. Please check back later.',
        };
      }

      return {
        sender: 'assistant',
        text: matches.length
          ? 'Here are published stays that may match:'
          : 'Here are a few published stays. Mention a city to narrow these down:',
        listings: results,
      };
    }

    return {
      sender: 'assistant',
      text: 'I can help with finding stays, booking a trip, or hosting. Try “Find stays in Nairobi” or choose a quick question below.',
    };
  }
}
