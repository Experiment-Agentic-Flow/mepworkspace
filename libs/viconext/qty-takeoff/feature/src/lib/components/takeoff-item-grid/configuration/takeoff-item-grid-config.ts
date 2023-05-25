import { Injectable } from '@angular/core';
import { MEPColumnOptions, MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;

  
  manual = [TakeOffQuantities.count]
  beamProfiled = [TakeOffQuantities.count, TakeOffQuantities.length, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.bottomSurfaceArea, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.endsSurfaceArea, TakeOffQuantities.holeSurfaceArea, TakeOffQuantities.referenceSideSurfaceArea, TakeOffQuantities.oppositeReferenceSideSurfaceArea]
  beamRectangular = [TakeOffQuantities.count, TakeOffQuantities.length, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.bottomSurfaceArea, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.endsSurfaceArea, TakeOffQuantities.holeSurfaceArea, TakeOffQuantities.referenceSideSurfaceArea, TakeOffQuantities.oppositeReferenceSideSurfaceArea]
  cableTray = [TakeOffQuantities.count, TakeOffQuantities.length]
  cableTrayFitting = [TakeOffQuantities.count]
  columnProfiled = [TakeOffQuantities.count, TakeOffQuantities.height, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.bottomSurfaceArea, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.holeSurfaceArea, TakeOffQuantities.verticalSurfaceArea]
  columnRectangular = [TakeOffQuantities.count,  TakeOffQuantities.height, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.bottomSurfaceArea, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.holeSurfaceArea, TakeOffQuantities.verticalSurfaceArea]
  curtainWall = [TakeOffQuantities.count]
  curtainWallFrame = [TakeOffQuantities.count, TakeOffQuantities.length, TakeOffQuantities.verticalMullions, TakeOffQuantities.horizontalMullions]
  curtainWallPanel = [TakeOffQuantities.count, TakeOffQuantities.surfaceArea]
  door = [TakeOffQuantities.count, TakeOffQuantities.width, TakeOffQuantities.height, TakeOffQuantities.perimeter, TakeOffQuantities.elementSurface]
  ductFitting = [TakeOffQuantities.count]
  ductRectangular = [TakeOffQuantities.count, TakeOffQuantities.length]
  ductRound = [TakeOffQuantities.count, TakeOffQuantities.length]
  equipment = [TakeOffQuantities.count]
  lightFixture = [TakeOffQuantities.count]
  object = [TakeOffQuantities.count]
  opening = [TakeOffQuantities.count, TakeOffQuantities.width, TakeOffQuantities.height, TakeOffQuantities.perimeter, TakeOffQuantities.elementSurface]
  pipeAndConduit = [TakeOffQuantities.count, TakeOffQuantities.length]
  pipeFitting = [TakeOffQuantities.count]
  railing = [TakeOffQuantities.count, TakeOffQuantities.length]
  rebar = [TakeOffQuantities.count]
  roof = [TakeOffQuantities.count, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.edgePerimeter, TakeOffQuantities.netBottomSurfaceArea, TakeOffQuantities.netTopSurfaceArea,	TakeOffQuantities.edgeSurfaceArea, TakeOffQuantities.holeCount,	TakeOffQuantities.holePerimeter, TakeOffQuantities.holeSurfaceArea]
  room = [TakeOffQuantities.count, TakeOffQuantities.height, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.perimeter, TakeOffQuantities.floorSurfaceArea]
  slab = [TakeOffQuantities.count, TakeOffQuantities.netVolume, TakeOffQuantities.grossVolume, TakeOffQuantities.edgePerimeter, TakeOffQuantities.netBottomSurfaceArea, TakeOffQuantities.netTopSurfaceArea,	TakeOffQuantities.edgeSurfaceArea, TakeOffQuantities.holeCount,	TakeOffQuantities.holePerimeter, TakeOffQuantities.holeSurfaceArea]
  stair = [TakeOffQuantities.count, TakeOffQuantities.height, TakeOffQuantities.netVolume, TakeOffQuantities.treadSurfaceArea, TakeOffQuantities.sideSurfaceArea]
  surface = [TakeOffQuantities.count, TakeOffQuantities.netVolume, TakeOffQuantities.bottomSurfaceArea, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.endsSurfaceArea, TakeOffQuantities.perimeter, TakeOffQuantities.holeSurfaceArea]
  wall = [TakeOffQuantities.count, TakeOffQuantities.length, TakeOffQuantities.netVolume, TakeOffQuantities.topSurfaceArea, TakeOffQuantities.endsSurfaceArea, TakeOffQuantities.netReferenceSideSurfaceArea, TakeOffQuantities.netOppositeReferenceSideSurfaceArea, TakeOffQuantities.referenceSideOpeningSurface, TakeOffQuantities.oppositeReferenceSideOpeningSurfaceArea]
  window = [TakeOffQuantities.count, TakeOffQuantities.width, TakeOffQuantities.height, TakeOffQuantities.perimeter, TakeOffQuantities.elementSurface]

  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition) {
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

export enum TakeOffQuantities {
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