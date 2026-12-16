import { Component, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  auth   = inject(AuthService);
  route = inject(ActivatedRoute);
  private location = inject(Location);

  loading = signal(false);
  error   = signal('');

  constructor() {
    if (this.route.snapshot.queryParamMap.has('oauthError')) {
      this.error.set('Google sign-in failed. Please check the OAuth configuration and try again.');
    }
  }

  signInWithGoogle() {
    this.loading.set(true);
    this.error.set('');
    this.auth.loginWithGoogle();
  }

  goBack() {
    this.location.back();
  }
}
