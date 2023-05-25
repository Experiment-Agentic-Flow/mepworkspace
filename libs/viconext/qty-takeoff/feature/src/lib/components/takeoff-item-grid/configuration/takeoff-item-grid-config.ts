import { Injectable } from '@angular/core';
import { MEPColumnOptions, MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;

  manual = [ColumnNames.count]
  beamProfiled = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.referenceSideSurfaceArea, ColumnNames.oppositeReferenceSideSurfaceArea]
  beamRectangular = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.referenceSideSurfaceArea, ColumnNames.oppositeReferenceSideSurfaceArea]
  cableTray = [ColumnNames.count, ColumnNames.length]
  cableTrayFitting = [ColumnNames.count]
  columnProfiled = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.verticalSurfaceArea]
  columnRectangular = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.holeSurfaceArea, ColumnNames.verticalSurfaceArea]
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
  roof = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.edgePerimeter, ColumnNames.netBottomSurfaceArea, ColumnNames.netTopSurfaceArea, ColumnNames.edgeSurfaceArea, ColumnNames.holeCount, ColumnNames.holePerimeter, ColumnNames.holeSurfaceArea]
  room = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.perimeter, ColumnNames.floorSurfaceArea]
  slab = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.grossVolume, ColumnNames.edgePerimeter, ColumnNames.netBottomSurfaceArea, ColumnNames.netTopSurfaceArea, ColumnNames.edgeSurfaceArea, ColumnNames.holeCount, ColumnNames.holePerimeter, ColumnNames.holeSurfaceArea]
  stair = [ColumnNames.count, ColumnNames.height, ColumnNames.netVolume, ColumnNames.treadSurfaceArea, ColumnNames.sideSurfaceArea]
  surface = [ColumnNames.count, ColumnNames.netVolume, ColumnNames.bottomSurfaceArea, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.perimeter, ColumnNames.holeSurfaceArea]
  wall = [ColumnNames.count, ColumnNames.length, ColumnNames.netVolume, ColumnNames.topSurfaceArea, ColumnNames.endsSurfaceArea, ColumnNames.netReferenceSideSurfaceArea, ColumnNames.netOppositeReferenceSideSurfaceArea, ColumnNames.referenceSideOpeningSurfaceArea, ColumnNames.oppositeReferenceSideOpeningSurfaceArea]
  window = [ColumnNames.count, ColumnNames.width, ColumnNames.height, ColumnNames.perimeter, ColumnNames.elementSurfaceArea]

  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition, private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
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


  getValues(itemType) {
    switch (itemType) {
      case ItemType.manual:
        return this.manual;
      case ItemType.beamProfiled:
        return this.beamProfiled;
      case ItemType.beamRectangular:
        return this.beamRectangular
      case ItemType.cableTray:
        return this.cableTray
      case ItemType.cableTrayFitting:
        return this.cableTrayFitting
      case ItemType.columnProfiled:
        return this.columnProfiled
      case ItemType.columnRectangular:
        return this.columnRectangular
      case ItemType.curtainWall:
        return this.curtainWall
      case ItemType.curtainWallFrame:
        return this.curtainWallFrame
      case ItemType.curtainWallPanel:
        return this.curtainWallPanel
      case ItemType.door:
        return this.door
      case ItemType.ductFitting:
        return this.ductFitting
      case ItemType.ductRectangular:
        return this.ductRectangular
      case ItemType.ductRound:
        return this.ductRound
      case ItemType.equipment:
        return this.equipment
      case ItemType.lightFixture:
        return this.lightFixture
      case ItemType.object:
        return this.object
      case ItemType.opening:
        return this.opening
      case ItemType.pipeAndConduit:
        return this.pipeAndConduit
      case ItemType.pipeFitting:
        return this.pipeFitting
      case ItemType.railing:
        return this.railing
      case ItemType.rebar:
        return this.rebar
      case ItemType.roof:
        return this.roof
      case ItemType.room:
        return this.room
      case ItemType.slab:
        return this.slab
      case ItemType.stair:
        return this.stair
      case ItemType.surface:
        return this.surface
      case ItemType.wall:
        return this.wall
      case ItemType.window:
        return this.window
    }
  }

}

export enum ItemType {
  manual = "Manual",
  beamProfiled = "Beam Profiled",
  beamRectangular = "Beam Rectangular",
  cableTray = "Cable Tray",
  cableTrayFitting = "Cable Tray Fitting",
  columnProfiled = "Column Profiled",
  columnRectangular = "Column Rectangular",
  curtainWall = "Curtain Wall",
  curtainWallFrame = "Curtain Wall Frame",
  curtainWallPanel = "Curtain Wall Panel",
  door = "Door",
  ductFitting = "Duct Fitting",
  ductRectangular = "Duct Rectangular",
  ductRound = "Duct Round",
  equipment = "Equipment",
  lightFixture = "Light Fixture",
  object = "Object",
  opening = "Opening",
  pipeAndConduit = "Pipe and Conduit",
  pipeFitting = "Pipe Fitting",
  railing = "Railing",
  rebar = "Rebar",
  roof = "Roof",
  room = "Room",
  slab = "Slab",
  stair = "Stair",
  surface = "Surface",
  wall = "Wall",
  window = "Window",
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