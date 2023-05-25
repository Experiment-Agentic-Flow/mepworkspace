import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemType, TakeoffItemGridConfig } from './takeoff-item-grid-config';

describe('TakeoffItemGridConfig', () => {
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffItemGridConfig,
        TakeoffItemGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = ['itemDescription', 'itemType','count', 'length', 'width', 'height', 'netVolume', 'grossVolume', 'bottomSurfaceArea', 'topSurfaceArea', 'endsSurfaceArea', 'netReferenceSideSurfaceArea', 'netOppositeReferenceSideSurfaceArea', 'referenceSideOpeningSurfaceArea', 'oppositeReferenceSideOpeningSurfaceArea', 'perimeter', 'edgePerimeter', 'netBottomSurfaceArea', 'netTopSurfaceArea', 'edgeSurfaceArea',
    'holeCount', 'holePerimeter', 'holeSurfaceArea','referenceSideSurfaceArea', 'oppositeReferenceSideSurfaceArea', 'verticalSurfaceArea', 'elementSurfaceArea', 'surfaceArea', 'floorSurfaceArea', 'treadSurfaceArea', 'sideSurfaceArea', 'verticalMullions', 'horizontalMullions'];
    const config = TestBed.inject(TakeoffItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should get quantity values for the item types',()=>{
    const config = TestBed.inject(TakeoffItemGridConfig);

    let itemtypes = Object.entries(ItemType);
    itemtypes.forEach(itemType => {
      let columns = [];
      columns = config.getValues(itemType[1]);
      expect(columns.length).toBeGreaterThan(0);
    })
  })

  it('should return the appropriate takeoff Quantities based on the item type', () => {
    const config = TestBed.inject(TakeoffItemGridConfig);
    expect(config.acquireReleventTakeoffQuantities(ItemType.manual)).toEqual(config.manual);
    expect(config.acquireReleventTakeoffQuantities(ItemType.beamProfiled)).toEqual(config.beamProfiled);
    expect(config.acquireReleventTakeoffQuantities(ItemType.beamRectangular)).toEqual(config.beamRectangular);
    expect(config.acquireReleventTakeoffQuantities(ItemType.cableTray)).toEqual(config.cableTray);
    expect(config.acquireReleventTakeoffQuantities(ItemType.cableTrayFitting)).toEqual(config.cableTrayFitting);
    expect(config.acquireReleventTakeoffQuantities(ItemType.columnProfiled)).toEqual(config.columnProfiled);
    expect(config.acquireReleventTakeoffQuantities(ItemType.columnRectangular)).toEqual(config.columnRectangular);
    expect(config.acquireReleventTakeoffQuantities(ItemType.curtainWall)).toEqual(config.curtainWall);
    expect(config.acquireReleventTakeoffQuantities(ItemType.curtainWallFrame)).toEqual(config.curtainWallFrame);
    expect(config.acquireReleventTakeoffQuantities(ItemType.curtainWallPanel)).toEqual(config.curtainWallPanel);
    expect(config.acquireReleventTakeoffQuantities(ItemType.door)).toEqual(config.door);
    expect(config.acquireReleventTakeoffQuantities(ItemType.ductFitting)).toEqual(config.ductFitting);
    expect(config.acquireReleventTakeoffQuantities(ItemType.ductRectangular)).toEqual(config.ductRectangular);
    expect(config.acquireReleventTakeoffQuantities(ItemType.ductRound)).toEqual(config.ductRound);
    expect(config.acquireReleventTakeoffQuantities(ItemType.equipment)).toEqual(config.equipment);
    expect(config.acquireReleventTakeoffQuantities(ItemType.lightFixture)).toEqual(config.lightFixture);
    expect(config.acquireReleventTakeoffQuantities(ItemType.object)).toEqual(config.object);
    expect(config.acquireReleventTakeoffQuantities(ItemType.opening)).toEqual(config.opening);
    expect(config.acquireReleventTakeoffQuantities(ItemType.pipeAndConduit)).toEqual(config.pipeAndConduit);
    expect(config.acquireReleventTakeoffQuantities(ItemType.pipeFitting)).toEqual(config.pipeFitting);
    expect(config.acquireReleventTakeoffQuantities(ItemType.railing)).toEqual(config.railing);
    expect(config.acquireReleventTakeoffQuantities(ItemType.rebar)).toEqual(config.rebar);
    expect(config.acquireReleventTakeoffQuantities(ItemType.railing)).toEqual(config.railing);
    expect(config.acquireReleventTakeoffQuantities(ItemType.roof)).toEqual(config.roof);
    expect(config.acquireReleventTakeoffQuantities(ItemType.room)).toEqual(config.room);
    expect(config.acquireReleventTakeoffQuantities(ItemType.slab)).toEqual(config.slab);
    expect(config.acquireReleventTakeoffQuantities(ItemType.stair)).toEqual(config.stair);
    expect(config.acquireReleventTakeoffQuantities(ItemType.surface)).toEqual(config.surface);
    expect(config.acquireReleventTakeoffQuantities(ItemType.wall)).toEqual(config.wall);
    expect(config.acquireReleventTakeoffQuantities(ItemType.window)).toEqual(config.window);
  });

});
