import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Category {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-category-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-filter.html',
  styleUrl: './category-filter.css'
})
export class CategoryFilter {
  @Output() categoryChanged = new EventEmitter<string>();

  selected = signal('all');

  categories: Category[] = [
    { id: 'all', label: 'All', icon: '🏠' },
    { id: 'beachfront', label: 'Beachfront', icon: '🏖️' },
    { id: 'city', label: 'City stays', icon: '🌆' },
    { id: 'pools', label: 'Amazing pools', icon: '🏊' },
    { id: 'mountains', label: 'Mountain', icon: '⛰️' },
    { id: 'cabins', label: 'Cabins', icon: '🪵' },
    { id: 'tropical', label: 'Tropical', icon: '🌴' },
    { id: 'luxury', label: 'Luxury', icon: '✨' },
    { id: 'islands', label: 'Islands', icon: '🏝️' },
    { id: 'forests', label: 'Forests', icon: '🌲' },
    { id: 'design', label: 'Design', icon: '🎨' },
    { id: 'romantic', label: 'Romantic', icon: '💕' },
  ];

  select(id: string) {
    this.selected.set(id);
    this.categoryChanged.emit(id);
  }
}
