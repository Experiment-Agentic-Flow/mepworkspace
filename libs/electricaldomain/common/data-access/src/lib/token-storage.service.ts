import { Injectable } from '@angular/core';
import { accessTokenConstant } from './common.models';

//https://github.com/bezkoder/angular-8-jwt-authentication/blob/master/src/app/_services/token-storage.service.ts
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private token: string | null = null;

  setToken(token: string): void {
    this.token = token;
    sessionStorage.setItem(accessTokenConstant, token);
    // Clean up legacy localStorage from previous code version
    localStorage.removeItem(accessTokenConstant);
  }

  getToken(): string | null {
    // Return from in-memory store (first call after hard refresh will be null)
    if (this.token) {
      return this.token;
    }

    const sessionToken = sessionStorage.getItem(accessTokenConstant);
    if (sessionToken) {
      this.token = sessionToken;
      return this.token;
    }

    // Fallback: migrate any legacy localStorage token (from old code version)
    const legacyToken = localStorage.getItem(accessTokenConstant);
    if (legacyToken) {
      sessionStorage.setItem(accessTokenConstant, legacyToken);
      localStorage.removeItem(accessTokenConstant);
      this.token = legacyToken;
      return this.token;
    }

    return null;
  }

  clearToken(): void {
    this.token = null;
    sessionStorage.removeItem(accessTokenConstant);
    // Clean up any legacy localStorage token
    localStorage.removeItem(accessTokenConstant);
  }
}
