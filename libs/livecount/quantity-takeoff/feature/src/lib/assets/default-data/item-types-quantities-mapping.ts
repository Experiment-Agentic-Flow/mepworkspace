import { Injectable } from '@angular/core';
import { QuantityNames } from './quantity-names';

@Injectable({ providedIn: 'root' })
export class ItemTypesQuantitiesMapping {
  other = [
    QuantityNames.count,
    QuantityNames.length,
    QuantityNames.width,
    QuantityNames.height,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.endsSurfaceArea,
    QuantityNames.referenceSideOpeningSurfaceArea,
    QuantityNames.oppositeReferenceSideOpeningSurfaceArea,
    QuantityNames.perimeter,
    QuantityNames.edgePerimeter,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.holeCount,
    QuantityNames.holePerimeter,
    QuantityNames.holeSurfaceArea,
    QuantityNames.referenceSideSurfaceArea,
    QuantityNames.oppositeReferenceSideSurfaceArea,
    QuantityNames.verticalSurfaceArea,
    QuantityNames.elementSurfaceArea,
    QuantityNames.floorSurfaceArea,
    QuantityNames.treadSurfaceArea,
    QuantityNames.sideSurfaceArea
  ];
  beam = [
    QuantityNames.count,
    QuantityNames.length,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.endsSurfaceArea,
    QuantityNames.holeSurfaceArea,
    QuantityNames.referenceSideSurfaceArea,
    QuantityNames.oppositeReferenceSideSurfaceArea,
  ];
  column = [
    QuantityNames.count,
    QuantityNames.height,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.holeSurfaceArea,
    QuantityNames.verticalSurfaceArea,
  ];
  door = [
    QuantityNames.count,
    QuantityNames.width,
    QuantityNames.height,
    QuantityNames.perimeter,
    QuantityNames.elementSurfaceArea,
  ];
  objectType = [QuantityNames.count];
  railing = [QuantityNames.count, QuantityNames.length];
  roof = [
    QuantityNames.count,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.edgePerimeter,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.holeCount,
    QuantityNames.holePerimeter,
    QuantityNames.holeSurfaceArea,
  ];
  room = [
    QuantityNames.count,
    QuantityNames.height,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.perimeter,
    QuantityNames.floorSurfaceArea,
  ];
  slab = [
    QuantityNames.count,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.edgePerimeter,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.holeCount,
    QuantityNames.holePerimeter,
    QuantityNames.holeSurfaceArea,
  ];
  stair = [
    QuantityNames.count,
    QuantityNames.height,
    QuantityNames.netVolume,
    QuantityNames.treadSurfaceArea,
    QuantityNames.sideSurfaceArea,
  ];
  surface = [
    QuantityNames.count,
    QuantityNames.netVolume,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.perimeter,
    QuantityNames.edgeSurfaceArea,
    QuantityNames.holeSurfaceArea,
  ];
  wall = [
    QuantityNames.count,
    QuantityNames.length,
    QuantityNames.netVolume,
    QuantityNames.grossVolume,
    QuantityNames.bottomSurfaceArea,
    QuantityNames.topSurfaceArea,
    QuantityNames.endsSurfaceArea,
    QuantityNames.referenceSideSurfaceArea,
    QuantityNames.oppositeReferenceSideSurfaceArea,
    QuantityNames.referenceSideOpeningSurfaceArea,
    QuantityNames.oppositeReferenceSideOpeningSurfaceArea,
  ];
  window = [
    QuantityNames.count,
    QuantityNames.width,
    QuantityNames.height,
    QuantityNames.perimeter,
    QuantityNames.elementSurfaceArea,
  ];
}
