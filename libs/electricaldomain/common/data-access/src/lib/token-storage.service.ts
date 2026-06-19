import { Injectable } from '@angular/core';
import { accessTokenConstant } from './common.models';

//https://github.com/bezkoder/angular-8-jwt-authentication/blob/master/src/app/_services/token-storage.service.ts

// An older token could still be sitting there from a previous session but oldToken is not used anymore.
// So, we need to remove it from localStorage and use sessionStorage instead.

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private sessionToken: string | null = null;

  setToken(token: string): void {
    this.sessionToken = token;
    localStorage.removeItem(accessTokenConstant);
    sessionStorage.setItem(accessTokenConstant, token);
  }

  getToken(): string | null {
    if (this.sessionToken) {
      return this.sessionToken;
    }
    const stored = sessionStorage.getItem(accessTokenConstant);
    if (stored) {
      this.sessionToken = stored;
      return this.sessionToken;
    }

    const oldToken = localStorage.getItem(accessTokenConstant);
    if (oldToken) {
      localStorage.removeItem(accessTokenConstant);
      this.sessionToken = oldToken;
      sessionStorage.setItem(accessTokenConstant, oldToken);
    }
    return this.sessionToken;
  }

  clearToken(): void {
    this.sessionToken = null;
    sessionStorage.removeItem(accessTokenConstant);
  }
}
