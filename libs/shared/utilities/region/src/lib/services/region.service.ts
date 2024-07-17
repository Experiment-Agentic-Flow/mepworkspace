import { Injectable } from '@angular/core';
import { getCurrencySymbol } from '@angular/common';
import { Currency } from '@hcworkspace/shared/utilities/region';

@Injectable({
  providedIn: 'root',
})
export class RegionService {

  getCurrencyBasedOnRegion(region: string): string {
    const currency = region === 'UK' ? Currency.GBP : Currency.USD;

    return getCurrencySymbol(currency.toString(), 'narrow');
  }

}
