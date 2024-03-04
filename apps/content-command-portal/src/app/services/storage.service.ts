import { Injectable } from '@angular/core';
import { StorageType } from '../models/storage-type';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  public readonly keyRedirectUrl: string = 'redirectUrl';
  public isClientStorageSupported = false;
  private customerNameBehaviorSubject = new BehaviorSubject<string>('no name');
  public customerName = this.customerNameBehaviorSubject.asObservable();

  constructor() {
    this.isClientStorageSupported = window.sessionStorage !== undefined;
  }

  public clear(key: string, type: StorageType): void {
    if (!this.isClientStorageSupported) {
      return;
    }
    const storage = this.getStorageFromType(type);
    return storage.removeItem(key);
  }

  public read(key: string, type: StorageType): string {
    if (!this.isClientStorageSupported) {
      return '';
    }
    const storage = this.getStorageFromType(type);
    return storage.getItem(key) as string;
  }

  public write(key: string, value: string, type: StorageType): void {
    if (!this.isClientStorageSupported) {
      return;
    }
    const storage = this.getStorageFromType(type);
    storage.setItem(key, value);
  }

    // RedirectUrl
    public getRedirectUrl(): string {
      return this.read(this.keyRedirectUrl, StorageType.local);
    }

    public setRedirectUrl(value: string): void {
      this.write(this.keyRedirectUrl, value, StorageType.local);
    }

    public clearRedirectUrl(): void {
      this.clear(this.keyRedirectUrl, StorageType.local);
    }

    public getStorageFromType(type: StorageType): Storage {
      let result: Storage = {} as Storage;

      switch (type) {
        case StorageType.session:
          result = window.sessionStorage;
          break;

        case StorageType.local:
          result = window.localStorage;
          break;
      }

      return result;
    }

    // function to set the customer's name
    public setCustomerName(name: string): void {
      this.customerNameBehaviorSubject.next(name);
    }
}
