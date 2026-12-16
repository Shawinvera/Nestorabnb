import { Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-back-button',
  standalone: true,
  template: `
    <button class="back-button" [class.compact]="compact()" type="button"
            aria-label="Go back" title="Go back" (click)="goBack()">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5m7 7-7-7 7-7" />
      </svg>
      @if (!compact()) {
        <span>Back</span>
      }
    </button>
  `,
  styleUrl: './back-button.css'
})
export class BackButton {
  compact = input(false);
  private location = inject(Location);

  goBack() {
    this.location.back();
  }
}
