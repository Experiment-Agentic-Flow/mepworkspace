import { Injectable } from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;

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
  object = [ColumnNames.count];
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

  validEditOperations = [
    ValidEditOperations.filtering,
    ValidEditOperations.grouping,
    ValidEditOperations.orderChange,
    ValidEditOperations.resizing,
    ValidEditOperations.sorting,
  ];

  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition, private stateService: StateService) {
    const gridColumns = this.getGridColumns();
    console.log("gridColumns", gridColumns);
    this.options = createGridOptions({
      columns: gridColumns,
      toolbarOptions: createToolbarOptions(),
    });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `takeoff-manager-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.options.stateStoring.storageKey = gridStorageKey));
  }

  private getGridColumns() {
    const allColumns = Object.values(ColumnNames);
    let columnDefinitionsForAllColumns: MEPColumnOptions[] = allColumns.map((column) => {
      return this.getDefaultColumnDefinitionsForColumn(column);
    });
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.itemType, this.columnDefinitions.origin, ...columnDefinitionsForAllColumns];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    return this.columnDefinitions.getDefaultColumnDefinitions(column, column);
  }

  getValues(itemType: string) {
    switch (itemType) {
      case QuantityTakeoffItemType.other:
        return this.other;
      case QuantityTakeoffItemType.beam:
        return this.beam;
      case QuantityTakeoffItemType.column:
        return this.column;
      case QuantityTakeoffItemType.curtainWall:
        return this.curtainWall;
      case QuantityTakeoffItemType.door:
        return this.door;
      case QuantityTakeoffItemType.objectType:
        return this.object;
      case QuantityTakeoffItemType.opening:
        return this.opening;
      case QuantityTakeoffItemType.railing:
        return this.railing;
      case QuantityTakeoffItemType.rebar:
        return this.rebar;
      case QuantityTakeoffItemType.roof:
        return this.roof;
      case QuantityTakeoffItemType.room:
        return this.room;
      case QuantityTakeoffItemType.slab:
        return this.slab;
      case QuantityTakeoffItemType.stair:
        return this.stair;
      case QuantityTakeoffItemType.surface:
        return this.surface;
      case QuantityTakeoffItemType.wall:
        return this.wall;
      case QuantityTakeoffItemType.window:
        return this.window;
    }
  }
}

export enum ColumnNames {
  count = 'count',
  length = 'length',
  width = 'width',
  height = 'height',
  netVolume = 'netVolume',
  grossVolume = 'grossVolume',
  bottomSurfaceArea = 'bottomSurfaceArea',
  topSurfaceArea = 'topSurfaceArea',
  endsSurfaceArea = 'endsSurfaceArea',
  netReferenceSideSurfaceArea = 'netReferenceSideSurfaceArea',
  netOppositeReferenceSideSurfaceArea = 'netOppositeReferenceSideSurfaceArea',
  referenceSideOpeningSurfaceArea = 'referenceSideOpeningSurfaceArea',
  oppositeReferenceSideOpeningSurfaceArea = 'oppositeReferenceSideOpeningSurfaceArea',
  perimeter = 'perimeter',
  edgePerimeter = 'edgePerimeter',
  netBottomSurfaceArea = 'netBottomSurfaceArea',
  netTopSurfaceArea = 'netTopSurfaceArea',
  edgeSurfaceArea = 'edgeSurfaceArea',
  holeCount = 'holeCount',
  holePerimeter = 'holePerimeter',
  holeSurfaceArea = 'holeSurfaceArea',
  referenceSideSurfaceArea = 'referenceSideSurfaceArea',
  oppositeReferenceSideSurfaceArea = 'oppositeReferenceSideSurfaceArea',
  verticalSurfaceArea = 'verticalSurfaceArea',
  elementSurfaceArea = 'elementSurfaceArea',
  surfaceArea = 'surfaceArea',
  floorSurfaceArea = 'floorSurfaceArea',
  treadSurfaceArea = 'treadSurfaceArea',
  sideSurfaceArea = 'sideSurfaceArea',
  verticalMullions = 'verticalMullions',
  horizontalMullions = 'horizontalMullions',
}

export enum ValidEditOperations {
  grouping = 'groupIndex',
  sorting = 'sortOrder',
  filtering = 'filterValue',
  orderChange = 'visibleIndex',
  resizing = 'width',
}
