import { Injectable } from "@angular/core";
import { ColumnNames } from "./grid-column-names";


@Injectable({ providedIn: 'root' })
export class ItemTypesQuantitiesMapping {

    other = [
        ColumnNames.count,
        ColumnNames.length,
        ColumnNames.width,
        ColumnNames.height,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.bottomSurfaceArea,
        ColumnNames.topSurfaceArea,
        ColumnNames.endsSurfaceArea,
        ColumnNames.netReferenceSideSurfaceArea,
        ColumnNames.netOppositeReferenceSideSurfaceArea,
        ColumnNames.referenceSideOpeningSurfaceArea,
        ColumnNames.oppositeReferenceSideOpeningSurfaceArea,
        ColumnNames.perimeter,
        ColumnNames.edgePerimeter,
        ColumnNames.netBottomSurfaceArea,
        ColumnNames.netTopSurfaceArea,
        ColumnNames.edgeSurfaceArea,
        ColumnNames.holeCount,
        ColumnNames.holePerimeter,
        ColumnNames.holeSurfaceArea,
        ColumnNames.referenceSideSurfaceArea,
        ColumnNames.oppositeReferenceSideSurfaceArea,
        ColumnNames.verticalSurfaceArea,
        ColumnNames.elementSurfaceArea,
        ColumnNames.surfaceArea,
        ColumnNames.floorSurfaceArea,
        ColumnNames.treadSurfaceArea,
        ColumnNames.sideSurfaceArea,
        ColumnNames.verticalMullions,
        ColumnNames.horizontalMullions,
    ];
    beam = [
        ColumnNames.count,
        ColumnNames.length,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.bottomSurfaceArea,
        ColumnNames.topSurfaceArea,
        ColumnNames.endsSurfaceArea,
        ColumnNames.holeSurfaceArea,
        ColumnNames.referenceSideSurfaceArea,
        ColumnNames.oppositeReferenceSideSurfaceArea,
    ];
    column = [
        ColumnNames.count,
        ColumnNames.height,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.bottomSurfaceArea,
        ColumnNames.topSurfaceArea,
        ColumnNames.holeSurfaceArea,
        ColumnNames.verticalSurfaceArea,
    ];
    curtainWall = [
        ColumnNames.count,
        ColumnNames.length,
        ColumnNames.surfaceArea,
        ColumnNames.verticalMullions,
        ColumnNames.horizontalMullions,
    ];
    door = [
        ColumnNames.count,
        ColumnNames.width,
        ColumnNames.height,
        ColumnNames.perimeter,
        ColumnNames.elementSurfaceArea,
    ];
    objectType = [ColumnNames.count];
    opening = [
        ColumnNames.count,
        ColumnNames.width,
        ColumnNames.height,
        ColumnNames.perimeter,
        ColumnNames.elementSurfaceArea,
    ];
    railing = [ColumnNames.count, ColumnNames.length];
    rebar = [ColumnNames.count];
    roof = [
        ColumnNames.count,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.edgePerimeter,
        ColumnNames.netBottomSurfaceArea,
        ColumnNames.netTopSurfaceArea,
        ColumnNames.edgeSurfaceArea,
        ColumnNames.holeCount,
        ColumnNames.holePerimeter,
        ColumnNames.holeSurfaceArea,
    ];
    room = [
        ColumnNames.count,
        ColumnNames.height,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.perimeter,
        ColumnNames.floorSurfaceArea,
    ];
    slab = [
        ColumnNames.count,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.edgePerimeter,
        ColumnNames.netBottomSurfaceArea,
        ColumnNames.netTopSurfaceArea,
        ColumnNames.edgeSurfaceArea,
        ColumnNames.holeCount,
        ColumnNames.holePerimeter,
        ColumnNames.holeSurfaceArea,
    ];
    stair = [
        ColumnNames.count,
        ColumnNames.height,
        ColumnNames.netVolume,
        ColumnNames.treadSurfaceArea,
        ColumnNames.sideSurfaceArea,
    ];
    surface = [
        ColumnNames.count,
        ColumnNames.netVolume,
        ColumnNames.bottomSurfaceArea,
        ColumnNames.topSurfaceArea,
        ColumnNames.endsSurfaceArea,
        ColumnNames.perimeter,
        ColumnNames.holeSurfaceArea,
    ];
    wall = [
        ColumnNames.count,
        ColumnNames.length,
        ColumnNames.netVolume,
        ColumnNames.grossVolume,
        ColumnNames.bottomSurfaceArea,
        ColumnNames.topSurfaceArea,
        ColumnNames.endsSurfaceArea,
        ColumnNames.netReferenceSideSurfaceArea,
        ColumnNames.netOppositeReferenceSideSurfaceArea,
        ColumnNames.referenceSideOpeningSurfaceArea,
        ColumnNames.oppositeReferenceSideOpeningSurfaceArea,
    ];
    window = [
        ColumnNames.count,
        ColumnNames.width,
        ColumnNames.height,
        ColumnNames.perimeter,
        ColumnNames.elementSurfaceArea,
    ];
}
