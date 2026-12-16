import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="display:inline-flex;align-items:center;gap:2px;">
      @for (s of stars; track s) {
        <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"
             [style.color]="s <= rating ? '#c4714a' : '#e8ddd0'">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      }
      @if (showLabel) {
        <span style="margin-left:5px;font-size:0.85rem;font-weight:700;color:#3a3530;">{{ rating }}</span>
        @if (count) {
          <span style="font-size:0.78rem;color:#7a6e65;"> ({{ count }})</span>
        }
      }
    </div>
  `
})
export class RatingStars {
  @Input() rating = 0;
  @Input() count?: number;
  @Input() showLabel = true;
  stars = [1, 2, 3, 4, 5];
}
