import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PropertyCard } from '../../components/property-card/property-card';
import { ListingService } from '../../services/listing';

@Component({
  selector: 'app-hotels',
  standalone: true,
  imports: [CommonModule, PropertyCard],
  templateUrl: './hotels.html',
  styleUrl: './hotels.css'
})
export class Hotels {
  private listingService = inject(ListingService);
  listings = computed(() => this.listingService.getAll().filter(listing =>
    listing.type.toLowerCase() === 'hotel' || listing.category.some(category => category.toLowerCase() === 'hotel')
  ));
}
