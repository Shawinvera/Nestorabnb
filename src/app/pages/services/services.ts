import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Listing } from '../../models/listing.model';
import { ListingService } from '../../services/listing';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './services.html',
  styleUrl: './services.css'
})
export class Services {
  private listingService = inject(ListingService);

  offers = computed(() => this.listingService.getAll().flatMap(listing =>
    (listing.services ?? []).map(name => ({ name, listing }))
  ));
}
