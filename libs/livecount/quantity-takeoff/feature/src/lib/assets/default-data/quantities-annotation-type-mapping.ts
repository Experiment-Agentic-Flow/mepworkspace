import { Injectable } from '@angular/core';
import { QuantityNames } from './quantity-names';

@Injectable({ providedIn: 'root' })
export class QuantitiesAnnotationTypeMapping {
  countTypeQuantities = [QuantityNames.count, QuantityNames.holeCount];

  lengthTypeQuantities = [
    QuantityNames.width,
    QuantityNames.height,
    QuantityNames.length,
    QuantityNames.verticalMullions,
    QuantityNames.horizontalMullions,
  ];

  areaTypeQuantities = [
    QuantityNames.elementSurfaceArea,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.endsSurfaceArea,
    QuantityNames.floorSurfaceArea,
    QuantityNames.holeSurfaceArea,
    QuantityNames.netBottomSurfaceArea,
    QuantityNames.netOppositeReferenceSideSurfaceArea,
    QuantityNames.netReferenceSideSurfaceArea,
    QuantityNames.netTopSurfaceArea,
    QuantityNames.oppositeReferenceSideOpeningSurfaceArea,
    QuantityNames.oppositeReferenceSideSurfaceArea,
    QuantityNames.referenceSideOpeningSurfaceArea,
    QuantityNames.referenceSideSurfaceArea,
    QuantityNames.sideSurfaceArea,
    QuantityNames.surfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.treadSurfaceArea,
    QuantityNames.verticalSurfaceArea,
  ];

  perimeterTypesQuantities = [
    QuantityNames.perimeter,
    QuantityNames.edgePerimeter,
    QuantityNames.holePerimeter
  ]
}
