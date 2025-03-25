import { Injectable } from '@angular/core';
import { QuantityNames } from './quantity-names';

@Injectable({ providedIn: 'root' })
export class QuantitiesUnitTypeMapping {
  countTypeQuantities = [
    QuantityNames.count
  ];
}
