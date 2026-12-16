import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth';
import { BackButton } from '../../../components/back-button/back-button';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, BackButton],
  templateUrl: './register.html'
})
export class Register {
  auth = inject(AuthService);
  router = inject(Router);

  name = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  loading = signal(false);
  error = signal('');
  showPassword = signal(false);
  agreeTerms = signal(false);

  stats = [
    { value: '2M+', label: 'Listings' },
    { value: '190', label: 'Countries' },
    { value: '50M+', label: 'Guests' },
  ];

  async submit() {
    if (!this.name() || !this.email() || !this.password()) { this.error.set('Please fill in all fields.'); return; }
    if (this.password() !== this.confirmPassword()) { this.error.set('Passwords do not match.'); return; }
    if (!this.agreeTerms()) { this.error.set('Please accept the terms of service.'); return; }
    this.loading.set(true); this.error.set('');
    const ok = await this.auth.register(this.name(), this.email(), this.password());
    this.loading.set(false);
    if (ok) this.router.navigate(['/']);
    else this.error.set('Could not create account. Please try again.');
  }
}
