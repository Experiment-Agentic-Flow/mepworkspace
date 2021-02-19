import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SummaryCalculationsService {

  constructor() { }

  round(number: number, decimals: number) {
    return Number(Math.round(<any>(number + 'e' + decimals)) + 'e-' + decimals);
  }

  calculateTotalPrice(quantity: number, netPrice: number, pricePerUnit: string) {
    let total = quantity * netPrice;
    const converted = Number(pricePerUnit);
    if (!Number.isNaN(converted) && converted > 0) {
      total /= converted;
    }
    return this.round(total, 2);
  }

  calculateTotalLaborHours(laborHours: number, laborFactor: number, quantity: number, pricePerUnit: string) {
    let total = laborHours * laborFactor * quantity;
    const converted = Number(pricePerUnit);
    if (!Number.isNaN(converted) && converted > 0) {
      total /= converted;
    }
    return total;
  }
}
