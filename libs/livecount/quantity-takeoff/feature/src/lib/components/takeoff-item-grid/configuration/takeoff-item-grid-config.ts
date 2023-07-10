import { Injectable } from '@angular/core';
import { MEPColumnOptions, MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { map, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;

  
  manual = [ColumnNames.count]
  beamProfiled = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.referenceSideSurfaceArea, ColumnNames.oppositeReferenceSideSurfaceArea]
  beamRectangular = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.referenceSideSurfaceArea, ColumnNames.oppositeReferenceSideSurfaceArea]
  cableTray = [ColumnNames.count, ColumnNames.length]
  cableTrayFitting = [ColumnNames.count]
  columnProfiled = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.verticalSurfaceArea]
  columnRectangular = [ColumnNames.count,  ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.verticalSurfaceArea]
  curtainWall = [ColumnNames.count]
  curtainWallFrame = [ColumnNames.count, ColumnNames.length, ColumnNames.verticalMullions, ColumnNames.horizontalMullions]
  curtainWallPanel = [ColumnNames.count, ColumnNames.surfaceArea]
  door = [ColumnNames.count, ColumnNames.width, ColumnNames.height, ColumnNames.perimeter, ColumnNames.elementSurfaceArea]
  ductFitting = [ColumnNames.count]
  ductRectangular = [ColumnNames.count, ColumnNames.length]
  ductRound = [ColumnNames.count, ColumnNames.length]
  equipment = [ColumnNames.count]
  lightFixture = [ColumnNames.count]
  object = [ColumnNames.count]
  opening = [ColumnNames.count, ColumnNames.width, ColumnNames.height, ColumnNames.perimeter, ColumnNames.elementSurfaceArea]
  pipeAndConduit = [ColumnNames.count, ColumnNames.length]
  pipeFitting = [ColumnNames.count]
  railing = [ColumnNames.count, ColumnNames.length]
  rebar = [ColumnNames.count]
  roof = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.edgePerimeter, ColumnNames.netBottomSurfaceArea, ColumnNames.netTopSurfaceArea,	ColumnNames.edgeSurfaceArea, ColumnNames.holeCount,	ColumnNames.holePerimeter, ColumnNames.holeSurfaceArea]
  room = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.perimeter, ColumnNames.floorSurfaceArea]
  slab = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.edgePerimeter, ColumnNames.netBottomSurfaceArea, ColumnNames.netTopSurfaceArea,	ColumnNames.edgeSurfaceArea, ColumnNames.holeCount,	ColumnNames.holePerimeter, ColumnNames.holeSurfaceArea]
  stair = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.treadSurfaceArea, ColumnNames.sideSurfaceArea]
  surface = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.perimeter, ColumnNames.holeSurfaceArea]
  wall = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.netReferenceSideSurfaceArea, ColumnNames.netOppositeReferenceSideSurfaceArea, ColumnNames.referenceSideOpeningSurfaceArea, ColumnNames.oppositeReferenceSideOpeningSurfaceArea]
  window = [ColumnNames.count, ColumnNames.width, ColumnNames.height, ColumnNames.perimeter, ColumnNames.elementSurfaceArea]

  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition, private stateService: StateService) {
    const gridColumns = this.getGridColumns();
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
    let columnDefinitionsForAllColumns: MEPColumnOptions[] = allColumns.map(column => {
      return this.getDefaultColumnDefinitionsForColumn(column);
    });
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.itemType, ...columnDefinitionsForAllColumns];
  }

  getDefaultColumnDefinitionsForColumn(column: string) {
    return this.columnDefinitions.getDefaultColumnDefinitions(column, column);
  }


  getValues(itemType: string) {
    switch (itemType) {
      case QuantityTakeoffItemType.Manual:
        return this.manual;
      case QuantityTakeoffItemType.BeamProfiled:
        return this.beamProfiled;
      case QuantityTakeoffItemType.BeamRectangular:
        return this.beamRectangular
      case QuantityTakeoffItemType.CableTray:
        return this.cableTray
      case QuantityTakeoffItemType.CableTrayFitting:
        return this.cableTrayFitting
      case QuantityTakeoffItemType.ColumnProfiled:
        return this.columnProfiled
      case QuantityTakeoffItemType.ColumnRectangular:
        return this.columnRectangular
      case QuantityTakeoffItemType.CurtainWall:
        return this.curtainWall
      case QuantityTakeoffItemType.CurtainWallFrame:
        return this.curtainWallFrame
      case QuantityTakeoffItemType.CurtainWallPanel:
        return this.curtainWallPanel
      case QuantityTakeoffItemType.Door:
        return this.door
      case QuantityTakeoffItemType.DuctFitting:
        return this.ductFitting
      case QuantityTakeoffItemType.DuctRectangular:
        return this.ductRectangular
      case QuantityTakeoffItemType.DuctRound:
        return this.ductRound
      case QuantityTakeoffItemType.Equipment:
        return this.equipment
      case QuantityTakeoffItemType.LightFixture:
        return this.lightFixture
      case QuantityTakeoffItemType.Object:
        return this.object
      case QuantityTakeoffItemType.Opening:
        return this.opening
      case QuantityTakeoffItemType.PipeAndConduit:
        return this.pipeAndConduit
      case QuantityTakeoffItemType.PipeFitting:
        return this.pipeFitting
      case QuantityTakeoffItemType.Railing:
        return this.railing
      case QuantityTakeoffItemType.Rebar:
        return this.rebar
      case QuantityTakeoffItemType.Roof:
        return this.roof
      case QuantityTakeoffItemType.Room:
        return this.room
      case QuantityTakeoffItemType.Slab:
        return this.slab
      case QuantityTakeoffItemType.Stair:
        return this.stair
      case QuantityTakeoffItemType.Surface:
        return this.surface
      case QuantityTakeoffItemType.Wall:
        return this.wall
      case QuantityTakeoffItemType.Window:
        return this.window
    }
  }
}

export enum ColumnNames {
  count = "count",
  length = "length",
  width = "width",
  height = "height",
  netVolume = "netVolume",
  grossVolume = "grossVolume",
  bottomSurfaceArea = "bottomSurfaceArea",
  topSurfaceArea = "topSurfaceArea",
  endsSurfaceArea = "endsSurfaceArea",
  netReferenceSideSurfaceArea = "netReferenceSideSurfaceArea",
  netOppositeReferenceSideSurfaceArea = "netOppositeReferenceSideSurfaceArea",
  referenceSideOpeningSurfaceArea = "referenceSideOpeningSurfaceArea",
  oppositeReferenceSideOpeningSurfaceArea = "oppositeReferenceSideOpeningSurfaceArea",
  perimeter = "perimeter",
  edgePerimeter = "edgePerimeter",
  netBottomSurfaceArea = "netBottomSurfaceArea",
  netTopSurfaceArea = "netTopSurfaceArea",
  edgeSurfaceArea = "edgeSurfaceArea",
  holeCount = "holeCount",
  holePerimeter = "holePerimeter",
  holeSurfaceArea = "holeSurfaceArea",
  referenceSideSurfaceArea = "referenceSideSurfaceArea",
  oppositeReferenceSideSurfaceArea = "oppositeReferenceSideSurfaceArea",
  verticalSurfaceArea = "verticalSurfaceArea",
  elementSurfaceArea = "elementSurfaceArea",
  surfaceArea = "surfaceArea",
  floorSurfaceArea = "floorSurfaceArea",
  treadSurfaceArea = "treadSurfaceArea",
  sideSurfaceArea = "sideSurfaceArea",
  verticalMullions = "verticalMullions",
  horizontalMullions = "horizontalMullions",
}