import { Injectable } from '@angular/core';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable({ providedIn: 'root' })
export class QuantitiesUnitTypeMapping {
  countTypeQuantities = [
    QuantityAnnotationType.count
  ];
  lengthTypeQuantities = [
    QuantityAnnotationType.length
  ];
  areaTypeQuantities = [
    QuantityAnnotationType.length
  ];
}
