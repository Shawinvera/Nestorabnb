import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  standalone: true,
  template: '<p>Signing you in…</p>',
})
export class OAuthCallback implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  async ngOnInit() {
    const signedIn = await this.auth.refreshCurrentUser();
    await this.router.navigateByUrl(signedIn ? '/dashboard' : '/login?oauthError=session_failed');
  }
}
