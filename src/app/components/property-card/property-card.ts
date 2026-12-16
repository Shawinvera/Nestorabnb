import { Component, Input, Output, EventEmitter, inject, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Listing } from '../../models/listing.model';
import { ListingService } from '../../services/listing';

@Component({
  selector: 'app-property-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './property-card.html',
  styleUrl: './property-card.css'
})
export class PropertyCard {
  @Input({ required: true }) listing!: Listing;
  @Input() linkToListing = true;
  @Output() saved = new EventEmitter<string>();

  private readonly injector = inject(Injector);
  currentImageIndex = 0;
  descriptionExpanded = false;

  private get listingService(): ListingService {
    return this.injector.get(ListingService);
  }

  get isSaved() { return this.listingService.isSaved(this.listing.id); }

  toggleSave(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.listingService.toggleSaved(this.listing.id);
    this.saved.emit(this.listing.id);
  }

  nextImage(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.currentImageIndex = (this.currentImageIndex + 1) % this.listing.images.length;
  }

  prevImage(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.currentImageIndex = (this.currentImageIndex - 1 + this.listing.images.length) % this.listing.images.length;
  }

  toggleDescription(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.descriptionExpanded = !this.descriptionExpanded;
  }
}
