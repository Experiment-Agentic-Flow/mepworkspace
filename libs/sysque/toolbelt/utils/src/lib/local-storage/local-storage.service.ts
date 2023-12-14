import { Injectable, NgZone } from '@angular/core';
@Injectable({
    providedIn: 'root',
})
export class LocalStorageService {
  constructor(private zone: NgZone) {}

  updateStorage(key: string, value: any) {
    this.zone.runOutsideAngular(() => {
      localStorage.setItem(key, JSON.stringify(value));
    });
  }

  getStorage(key: string ):any {
    const value = localStorage.getItem(key);
    return value? JSON.parse(value) : null;
  }
}