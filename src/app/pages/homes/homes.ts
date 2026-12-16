import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PropertyCard } from '../../components/property-card/property-card';
import { ListingService } from '../../services/listing';

@Component({
  selector: 'app-homes',
  standalone: true,
  imports: [CommonModule, PropertyCard],
  templateUrl: './homes.html',
  styleUrl: './homes.css'
})
export class Homes {
  private listingService = inject(ListingService);
  listings = computed(() => this.listingService.getAll());
}
