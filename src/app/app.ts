import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';
import { filter } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, Navbar, Footer],
  template: `
    @if (showNav()) {
      <app-navbar />
    }
    <main [class.min-h-screen]="showNav()">
      <router-outlet />
    </main>
    @if (showNav()) {
      <app-footer />
    }
  `
})
export class App {
  private router = inject(Router);

  // Routes where the navbar and footer should be hidden
  private hiddenRoutes = ['/login', '/register', '/host', '/profile'];

  showNav = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => !this.hiddenRoutes.includes((e as NavigationEnd).urlAfterRedirects))
    ),
    { initialValue: !this.hiddenRoutes.includes(this.router.url) }
  );
}
