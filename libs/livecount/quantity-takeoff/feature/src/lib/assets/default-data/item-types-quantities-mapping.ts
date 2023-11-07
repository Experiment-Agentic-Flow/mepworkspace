import { Injectable } from "@angular/core";
import { QuantityNames } from "./quantity-names";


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
        QuantityNames.netReferenceSideSurfaceArea,
        QuantityNames.netOppositeReferenceSideSurfaceArea,
        QuantityNames.referenceSideOpeningSurfaceArea,
        QuantityNames.oppositeReferenceSideOpeningSurfaceArea,
        QuantityNames.perimeter,
        QuantityNames.edgePerimeter,
        QuantityNames.netBottomSurfaceArea,
        QuantityNames.netTopSurfaceArea,
        QuantityNames.edgeSurfaceArea,
        QuantityNames.holeCount,
        QuantityNames.holePerimeter,
        QuantityNames.holeSurfaceArea,
        QuantityNames.referenceSideSurfaceArea,
        QuantityNames.oppositeReferenceSideSurfaceArea,
        QuantityNames.verticalSurfaceArea,
        QuantityNames.elementSurfaceArea,
        QuantityNames.surfaceArea,
        QuantityNames.floorSurfaceArea,
        QuantityNames.treadSurfaceArea,
        QuantityNames.sideSurfaceArea,
        QuantityNames.verticalMullions,
        QuantityNames.horizontalMullions,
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
    curtainWall = [
        QuantityNames.count,
        QuantityNames.length,
        QuantityNames.surfaceArea,
        QuantityNames.verticalMullions,
        QuantityNames.horizontalMullions,
    ];
    door = [
        QuantityNames.count,
        QuantityNames.width,
        QuantityNames.height,
        QuantityNames.perimeter,
        QuantityNames.elementSurfaceArea,
    ];
    objectType = [QuantityNames.count];
    opening = [
        QuantityNames.count,
        QuantityNames.width,
        QuantityNames.height,
        QuantityNames.perimeter,
        QuantityNames.elementSurfaceArea,
    ];
    railing = [QuantityNames.count, QuantityNames.length];
    rebar = [QuantityNames.count];
    roof = [
        QuantityNames.count,
        QuantityNames.netVolume,
        QuantityNames.grossVolume,
        QuantityNames.edgePerimeter,
        QuantityNames.netBottomSurfaceArea,
        QuantityNames.netTopSurfaceArea,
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
        QuantityNames.netBottomSurfaceArea,
        QuantityNames.netTopSurfaceArea,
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
        QuantityNames.endsSurfaceArea,
        QuantityNames.perimeter,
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
        QuantityNames.netReferenceSideSurfaceArea,
        QuantityNames.netOppositeReferenceSideSurfaceArea,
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
