import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalStorageService {
  private readonly KEY_PREFIX = 'mep.';

  constructor() {}

  get<T>(key: string) {
    const stringValue = window.localStorage.getItem(this.buildKey(key));
    try {
      const value = JSON.parse(stringValue);
      return value as T;
    } catch {
      return undefined;
    }
  }

  set(key: string, value: any) {
    const stringValue = JSON.stringify(value);
    window.localStorage.setItem(this.buildKey(key), stringValue);
  }

  private buildKey(key: string) {
    return this.KEY_PREFIX + key;
  }
}
