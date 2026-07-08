import { Injectable, computed, inject, signal } from '@angular/core';
import {
  DEFAULT_SHOP_MEASUREMENT_PREFERENCES,
  ShopMeasurementPreferences,
} from '../models/shop-measurement-preferences.model';
import { ShopSessionService } from './shop-session.service';

const STORAGE_KEY_PREFIX = 'fabui-shop-measurement-prefs';

@Injectable({ providedIn: 'root' })
export class ShopMeasurementPreferencesService {
  private readonly shopSession = inject(ShopSessionService);

  private readonly preferences = signal<ShopMeasurementPreferences>({
    ...DEFAULT_SHOP_MEASUREMENT_PREFERENCES,
  });

  readonly showMeasurements = computed(() => this.preferences().showMeasurements);
  readonly showBoundingBox = computed(() => this.preferences().showBoundingBox);
  readonly showGhosting = computed(() => this.preferences().showGhosting);

  /** Restore persisted preferences for the active worker (call on shop focus entry). */
  restoreForActiveWorker(): void {
    const workerId = this.shopSession.activeSession()?.workerId;
    if (!workerId) {
      this.preferences.set({ ...DEFAULT_SHOP_MEASUREMENT_PREFERENCES });
      return;
    }
    this.preferences.set(this.readFromStorage(workerId));
  }

  toggleMeasurements(): void {
    this.patch({ showMeasurements: !this.preferences().showMeasurements });
  }

  toggleBoundingBox(): void {
    this.patch({ showBoundingBox: !this.preferences().showBoundingBox });
  }

  toggleGhosting(): void {
    this.patch({ showGhosting: !this.preferences().showGhosting });
  }

  private patch(patch: Partial<ShopMeasurementPreferences>): void {
    const next = { ...this.preferences(), ...patch };
    this.preferences.set(next);
    const workerId = this.shopSession.activeSession()?.workerId;
    if (workerId) {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}-${workerId}`, JSON.stringify(next));
    }
  }

  private readFromStorage(workerId: string): ShopMeasurementPreferences {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}-${workerId}`);
      if (!raw) return { ...DEFAULT_SHOP_MEASUREMENT_PREFERENCES };
      const parsed = JSON.parse(raw) as Partial<ShopMeasurementPreferences>;
      return {
        showMeasurements: !!parsed.showMeasurements,
        showBoundingBox: !!parsed.showBoundingBox,
        showGhosting: !!parsed.showGhosting,
      };
    } catch {
      return { ...DEFAULT_SHOP_MEASUREMENT_PREFERENCES };
    }
  }
}
