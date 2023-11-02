import { Injectable } from "@angular/core";
import { ColumnNames } from "./grid-column-names";


@Injectable({ providedIn: 'root' })
export class QuantitiesAnnotationTypeMapping {
    countTypeQuantities = [ColumnNames.count, ColumnNames.holeCount];

    lengthTypeQuantities = [ColumnNames.width,
    ColumnNames.height,
    ColumnNames.length,
    ColumnNames.verticalMullions,
    ColumnNames.horizontalMullions
    ];

    areaTypeQuantities = [ColumnNames.perimeter,
    ColumnNames.elementSurfaceArea,
    ColumnNames.netVolume,
    ColumnNames.grossVolume,
    ColumnNames.bottomSurfaceArea,
    ColumnNames.edgePerimeter,
    ColumnNames.edgeSurfaceArea,
    ColumnNames.endsSurfaceArea,
    ColumnNames.floorSurfaceArea,
    ColumnNames.holePerimeter,
    ColumnNames.holeSurfaceArea,
    ColumnNames.netBottomSurfaceArea,
    ColumnNames.netOppositeReferenceSideSurfaceArea,
    ColumnNames.netReferenceSideSurfaceArea,
    ColumnNames.netTopSurfaceArea,
    ColumnNames.oppositeReferenceSideOpeningSurfaceArea,
    ColumnNames.oppositeReferenceSideSurfaceArea,
    ColumnNames.referenceSideOpeningSurfaceArea,
    ColumnNames.referenceSideSurfaceArea,
    ColumnNames.sideSurfaceArea,
    ColumnNames.surfaceArea,
    ColumnNames.topSurfaceArea,
    ColumnNames.treadSurfaceArea,
    ColumnNames.verticalSurfaceArea
    ];

}