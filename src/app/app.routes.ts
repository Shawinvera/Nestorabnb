import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '',           loadComponent: () => import('./pages/home/home').then(m => m.Home) },
  { path: 'dashboard',  loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard) },
  { path: 'homes',      loadComponent: () => import('./pages/homes/homes').then(m => m.Homes) },
  { path: 'hotels',     loadComponent: () => import('./pages/hotels/hotels').then(m => m.Hotels) },
  { path: 'experiences',loadComponent: () => import('./pages/experiences/experiences').then(m => m.Experiences) },
  { path: 'services',   loadComponent: () => import('./pages/services/services').then(m => m.Services) },
  { path: 'search',     redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'listing/:id',loadComponent: () => import('./pages/listing-detail/listing-detail').then(m => m.ListingDetail) },
  { path: 'checkout/:id',loadComponent: () => import('./pages/checkout/checkout').then(m => m.Checkout) },
  { path: 'trips',      loadComponent: () => import('./pages/my-trips/my-trips').then(m => m.MyTrips) },
  { path: 'profile',    loadComponent: () => import('./pages/profile/profile').then(m => m.Profile) },
  { path: 'host',       loadComponent: () => import('./pages/host-dashboard/host-dashboard').then(m => m.HostDashboard) },
  { path: 'login',      loadComponent: () => import('./pages/auth/login/login').then(m => m.Login) },
  { path: 'auth/callback', loadComponent: () => import('./pages/auth/oauth-callback').then(m => m.OAuthCallback) },
  { path: 'register',   loadComponent: () => import('./pages/auth/register/register').then(m => m.Register) },
  { path: '**', redirectTo: '' }
];
