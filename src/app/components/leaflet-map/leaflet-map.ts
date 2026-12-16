import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ViewChild,
  AfterViewInit,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface MapPin {
  lat: number;
  lng: number;
  label: string;
  id?: string;
}

@Component({
  selector: 'app-leaflet-map',
  standalone: true,
  templateUrl: './leaflet-map.html',
  styleUrl: './leaflet-map.css'
})
export class LeafletMap implements AfterViewInit, OnChanges, OnDestroy {
  @Input() pins: MapPin[] = [];
  @Input() center: [number, number] = [0, 20];
  @Input() zoom: number = 2;
  @Input() height: string = '100%';
  @Input() activePinId: string | null = null;

  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private map: any = null;
  private markers: any[] = [];
  private L: any = null;

  async ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.L = await import('leaflet');
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!this.map || !this.L) return;
    if (changes['pins']) this.renderPins();
    if (changes['activePinId']) this.highlightPin();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap() {
    const L = this.L;

    // Fix default marker icon paths broken by Webpack/bundlers
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    this.map = L.map(this.mapContainer.nativeElement, {
      center: this.center,
      zoom: this.zoom,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.renderPins();
  }

  private renderPins() {
    const L = this.L;
    if (!this.map || !L) return;

    // Clear old markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    if (!this.pins.length) return;

    const bounds: [number, number][] = [];

    this.pins.forEach(pin => {
      const isActive = pin.id === this.activePinId;
      const icon = L.divIcon({
        className: '',
        html: `<div class="map-price-pin${isActive ? ' active' : ''}">${pin.label}</div>`,
        iconAnchor: [32, 16],
      });

      const marker = L.marker([pin.lat, pin.lng], { icon })
        .addTo(this.map)
        .bindPopup(`<strong>${pin.label}</strong>`);

      this.markers.push(marker);
      bounds.push([pin.lat, pin.lng]);
    });

    if (bounds.length === 1) {
      this.map.setView(bounds[0], this.zoom);
    } else if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [40, 40] });
    }
  }

  private highlightPin() {
    if (!this.L || !this.markers.length) return;
    // Re-render all pins to update active state
    this.renderPins();
  }
}
