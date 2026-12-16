import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {
  socials = [
    { name: 'Instagram', abbr: 'IG', href: '#' },
    { name: 'Twitter', abbr: 'TW', href: '#' },
    { name: 'Facebook', abbr: 'FB', href: '#' },
  ];

  discoverLinks = ['Beach stays', 'Mountain retreats', 'City apartments', 'Unique homes', 'Cabins & lodges', 'Pet-friendly'];
  hostLinks = ['List your property', 'Host resources', 'Community forum', 'Superhost program', 'Responsible hosting'];
  supportLinks = ['Help centre', 'Cancellation options', 'Safety information', 'Report a concern', 'Contact us'];
}
