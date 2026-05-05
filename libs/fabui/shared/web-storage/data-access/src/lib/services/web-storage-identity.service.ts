import { Injectable, Signal, computed, signal } from '@angular/core';

interface WebStorageIdentity {
  tenantId: string | null;
  userId: string | null;
}

/**
 * Holds the active tenant/user identity used to scope storage keys.
 *
 * Using a single private signal ensures both fields are updated atomically —
 * any derived computed or call-time read always sees a consistent pair of values.
 * Prefer calling `update()` over setting fields individually so that concurrent
 * emissions (e.g. a logout followed immediately by a re-login) never leave
 * `tenantId` and `userId` pointing at different sessions.
 */
@Injectable({ providedIn: 'root' })
export class WebStorageIdentityService {
  private readonly _identity = signal<WebStorageIdentity>({ tenantId: null, userId: null });

  readonly tenantId: Signal<string | null> = computed(() => this._identity().tenantId);
  readonly userId: Signal<string | null> = computed(() => this._identity().userId);

  /**
   * Atomically replace both identity fields.
   * Pass `null` for either field to clear it (e.g. on logout).
   */
  update(tenantId: string | null, userId: string | null): void {
    this._identity.set({ tenantId, userId });
  }
}
