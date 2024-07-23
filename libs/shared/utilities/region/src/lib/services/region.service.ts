import { Injectable } from '@angular/core';
import { getCurrencySymbol } from '@angular/common';
import { Currency } from '@hcworkspace/shared/utilities/region';

@Injectable({
  providedIn: 'root',
})
export class RegionService {
  getCurrencySymbolBasedOnRegion(region: string): string {
    const currency = this.getCurrencyBasedOnRegion(region);

    return getCurrencySymbol(currency.toString(), 'narrow');
  }

  private getCurrencyBasedOnRegion(region: string): Currency {
    switch (region) {
      case 'UK':
        return Currency.GBP;
      default:
        return Currency.USD;
    }
  }
}
