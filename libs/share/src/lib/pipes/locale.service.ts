import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocaleService {
  public getCountryCode(): string {
    return 'en-US';
  }

  public getCurrencyCode(): string {
    return 'USD';
  }
}
