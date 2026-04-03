import { Injectable } from '@angular/core';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { BehaviorSubject, Observable } from 'rxjs';

const SESSION_STORAGE_KEY = 'fabui_design_session_token';
const SESSION_TOKEN_HANDOFF_STORAGE_KEY = 'fabui_design_session_token_handoff';
const SESSION_TOKEN_HANDOFF_TTL_MS = 30000;

export type RestoredSessionValidationStatus = 'not-required' | 'pending' | 'valid' | 'invalid';

/**
 * Service for managing secure session token persistence in fabui-design.
 *
 * SECURITY NOTE: This uses sessionStorage as a supplement to HttpOnly cookies:
 * - sessionStorage is cleared by browser on tab close (auto cleanup on close/restore)
 * - sessionStorage survives page refresh (needed for SPA experience)
 * - NOT accessible cross-origin, protecting against XSS from external domains
 * - Token expiration validated server-side on every request
 *
 *   sessionStorage is vulnerable to same-origin XSS. Do NOT store highly sensitive tokens here
 * without proper input sanitization and CSP headers in place. Consider HttpOnly cookies as primary auth method.
 *
 * Combined with HttpOnly refresh tokens and server-side validation, this provides defense-in-depth.
 */
@Injectable({
  providedIn: 'root',
})
export class FabuiDesignSessionRestoreService {
  private readonly restoredSessionValidationStatusSubject = new BehaviorSubject<RestoredSessionValidationStatus>(
    'not-required'
  );

  readonly restoredSessionValidationStatus$: Observable<RestoredSessionValidationStatus> =
    this.restoredSessionValidationStatusSubject.asObservable();

  constructor() {
    this.initializeSessionCleanup();
  }

  /**
   * Initialize session cleanup on app startup.
   * Clears tokens that survived browser session-restore (Ctrl+Shift+T).
   * Allows tokens to survive on normal refresh (F5).
   */
  private initializeSessionCleanup(): void {
    const nav = performance.getEntriesByType?.('navigation')?.[0] as PerformanceNavigationTiming | undefined;
    // Clear token only on new session (not on refresh)
    if (!nav || nav.type !== 'reload') {
      this.clearSessionToken();
    }
  }

  /**
   * Save session token to sessionStorage (SPA page refresh survival)
   */
  saveSessionToken(token: SessionToken): void {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(token));
    } catch (e) {
      console.warn('Failed to save session token to sessionStorage:', e);
    }
  }

  /**
   * Restore session token from sessionStorage.
   * Detached windows (bom-detached) copy the token from the opener window when local storage is empty.
   * New tab/window handoff uses a short-lived localStorage entry.
   */
  restoreSessionToken(): SessionToken | null {
    try {
      let stored = sessionStorage.getItem(SESSION_STORAGE_KEY);

      // Detached windows have their own sessionStorage; copy token from opener when available.
      if (!stored && window.opener) {
        try {
          stored = window.opener.sessionStorage.getItem(SESSION_STORAGE_KEY);
          if (stored) {
            sessionStorage.setItem(SESSION_STORAGE_KEY, stored);
          }
        } catch {
          // Ignore cross-window access issues and continue with normal flow.
        }
      }

      if (!stored) {
        stored = this.consumeSessionTokenHandoff();
        if (stored) {
          sessionStorage.setItem(SESSION_STORAGE_KEY, stored);
        }
      }

      if (!stored) {
        this.setRestoredSessionValidationStatus('not-required');
        return null;
      }

      const token = JSON.parse(stored) as SessionToken;

      // Validate token expiration (server is authoritative)
      if (this.isTokenExpired(token)) {
        this.clearSessionToken();
        return null;
      }

      this.setRestoredSessionValidationStatus('pending');

      return token;
    } catch (e) {
      console.warn('Failed to restore session token from sessionStorage:', e);
      this.setRestoredSessionValidationStatus('not-required');
      return null;
    }
  }

  /**
   * Clear session token from sessionStorage (on logout or session close)
   */
  clearSessionToken(): void {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      this.setRestoredSessionValidationStatus('not-required');
    } catch (e) {
      console.warn('Failed to clear session token from sessionStorage:', e);
    }
  }

  getRestoredSessionValidationStatus(): RestoredSessionValidationStatus {
    return this.restoredSessionValidationStatusSubject.value;
  }

  markRestoredSessionValidationValid(): void {
    this.setRestoredSessionValidationStatus('valid');
  }

  markRestoredSessionValidationInvalid(): void {
    this.setRestoredSessionValidationStatus('invalid');
  }

  private setRestoredSessionValidationStatus(status: RestoredSessionValidationStatus): void {
    this.restoredSessionValidationStatusSubject.next(status);
  }

  /**
   * Check if token has expired
   */
  private isTokenExpired(token: SessionToken): boolean {
    if (!token.expires) {
      return false;
    }

    const expiresAt = new Date(token.expires);
    const now = new Date();
    return expiresAt <= now;
  }

  private consumeSessionTokenHandoff(): string | null {
    try {
      const rawHandoff = localStorage.getItem(SESSION_TOKEN_HANDOFF_STORAGE_KEY);
      if (!rawHandoff) {
        return null;
      }

      localStorage.removeItem(SESSION_TOKEN_HANDOFF_STORAGE_KEY);

      const parsed = JSON.parse(rawHandoff) as { token?: string; createdAt?: number };
      if (!parsed?.token || typeof parsed.createdAt !== 'number') {
        return null;
      }

      if (Date.now() - parsed.createdAt > SESSION_TOKEN_HANDOFF_TTL_MS) {
        return null;
      }

      return parsed.token;
    } catch {
      localStorage.removeItem(SESSION_TOKEN_HANDOFF_STORAGE_KEY);
      return null;
    }
  }
}
