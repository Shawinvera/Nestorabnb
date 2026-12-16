import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  isHost: boolean;
  verified: boolean;
  joinedYear: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private _user = signal<User | null>(null);

  user      = this._user.asReadonly();
  isLoggedIn = computed(() => this._user() !== null);

  constructor() {
    const saved = localStorage.getItem('nestora_user');
    if (saved) this._user.set(JSON.parse(saved));
    this.refreshCurrentUser();
  }

  loginWithGoogle(): void {
    window.location.assign('/oauth2/authorization/google');
  }

  refreshCurrentUser(): Promise<boolean> {
    return new Promise(resolve => {
      this.http.get<User>('/api/auth/me').subscribe({
        next: user => {
          localStorage.setItem('nestora_user', JSON.stringify(user));
          this._user.set(user);
          resolve(true);
        },
        error: () => resolve(false),
      });
    });
  }

  /** Legacy email/password login kept for compatibility */
  login(email: string, _password: string): Promise<boolean> {
    return new Promise(resolve => {
      this.http.post<{ token: string; user: User }>('/api/auth/login', { email, password: _password }).subscribe({
        next: response => {
          localStorage.setItem('nestora_token', response.token);
          localStorage.setItem('nestora_user', JSON.stringify(response.user));
          this._user.set(response.user);
          resolve(true);
        },
        error: () => resolve(false),
      });
    });
  }

  register(name: string, email: string, _password: string): Promise<boolean> {
    return new Promise(resolve => {
      this.http.post<{ token: string; user: User }>('/api/auth/register', { name, email, password: _password }).subscribe({
        next: response => {
          localStorage.setItem('nestora_token', response.token);
          localStorage.setItem('nestora_user', JSON.stringify(response.user));
          this._user.set(response.user);
          resolve(true);
        },
        error: () => resolve(false),
      });
    });
  }

  logout(): void {
    this.http.post('/api/auth/logout', {}).subscribe({
      error: error => console.error('Unable to clear server session', error),
    });
    localStorage.removeItem('nestora_token');
    localStorage.removeItem('nestora_user');
    this._user.set(null);
  }
}
