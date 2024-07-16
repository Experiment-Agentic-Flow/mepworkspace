import { Injectable } from '@angular/core';
import { QuantityNames } from './quantity-names';

@Injectable({ providedIn: 'root' })
export class QuantitiesAnnotationTypeMapping {
  countTypeQuantities = [
    QuantityNames.count,
    QuantityNames.holeCount
  ];

  lengthTypeQuantities = [
    QuantityNames.width,
    QuantityNames.height,
    QuantityNames.length,
  ];

  areaTypeQuantities = [
    QuantityNames.elementSurfaceArea,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.endsSurfaceArea,
    QuantityNames.floorSurfaceArea,
    QuantityNames.holeSurfaceArea,
    QuantityNames.oppositeReferenceSideOpeningSurfaceArea,
    QuantityNames.oppositeReferenceSideSurfaceArea,
    QuantityNames.referenceSideOpeningSurfaceArea,
    QuantityNames.referenceSideSurfaceArea,
    QuantityNames.sideSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.treadSurfaceArea,
    QuantityNames.verticalSurfaceArea,
  ];

  perimeterTypesQuantities = [
    QuantityNames.perimeter,
    QuantityNames.edgePerimeter,
    QuantityNames.holePerimeter
  ];

  volumeTypeQuantities = [
    QuantityNames.netVolume,
    QuantityNames.grossVolume
  ];
}
