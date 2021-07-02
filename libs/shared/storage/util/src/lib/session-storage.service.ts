import { Injectable } from '@angular/core';

/**
 * Wraps functionality of `window.sessionStorage` handling types other than string.
 *
 * A session lasts as long as the tab or the browser is open, and survives over page reloads and restores.
 *
 * See https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
 */
@Injectable({
  providedIn: 'root',
})
export class SessionStorageService {
  private readonly KEY_PREFIX = 'mep.';

  constructor() {}

  get<T>(key: string) {
    const stringValue = window.sessionStorage.getItem(this.buildKey(key));
    try {
      const value = JSON.parse(stringValue);
      return value as T;
    } catch {
      return undefined;
    }
  }

  set(key: string, value: any) {
    const stringValue = JSON.stringify(value);
    window.sessionStorage.setItem(this.buildKey(key), stringValue);
  }

  private buildKey(key: string) {
    return this.KEY_PREFIX + key;
  }
}
