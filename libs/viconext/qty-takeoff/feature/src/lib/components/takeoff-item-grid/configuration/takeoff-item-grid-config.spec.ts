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

});
