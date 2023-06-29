import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, isNumber } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './takeoff-item-grid-config';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('TakeoffItemGridConfig', () => {
  const stateServiceStub = MockService(StateService, {
    userId$: EMPTY,
  })

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffItemGridConfig,
        TakeoffItemGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = [
      'itemDescription',
      'itemType',
      'count',
      'length',
      'width',
      'height',
      'netVolume',
      'grossVolume',
      'bottomSurfaceArea',
      'topSurfaceArea',
      'endsSurfaceArea',
      'netReferenceSideSurfaceArea',
      'netOppositeReferenceSideSurfaceArea',
      'referenceSideOpeningSurfaceArea',
      'oppositeReferenceSideOpeningSurfaceArea',
      'perimeter',
      'edgePerimeter',
      'netBottomSurfaceArea',
      'netTopSurfaceArea',
      'edgeSurfaceArea',
      'holeCount',
      'holePerimeter',
      'holeSurfaceArea',
      'referenceSideSurfaceArea',
      'oppositeReferenceSideSurfaceArea',
      'verticalSurfaceArea',
      'elementSurfaceArea',
      'surfaceArea',
      'floorSurfaceArea',
      'treadSurfaceArea',
      'sideSurfaceArea',
      'verticalMullions',
      'horizontalMullions',
    ];
    const config = TestBed.inject(TakeoffItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].name).toEqual(dataField);
    });
  });

  it('should set grid state key with user id',()=>{
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of('1');

    const config = TestBed.inject(TakeoffItemGridConfig);
    expect(config.options).toBeDefined();
    expect(config.options.stateStoring.storageKey).toEqual("takeoff-manager-grid-user-state-1")

  });

  it('should get quantity values for the item types', () => {
    const config = TestBed.inject(TakeoffItemGridConfig);
    let itemtypes = Object.values(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    itemtypes.forEach((itemType) => {
      if (isNumber(itemType)) {
        let columns = [];
        columns = config.getValues(itemType);
        expect(columns.length).toBeGreaterThan(0);
      }
    });
  });
});
