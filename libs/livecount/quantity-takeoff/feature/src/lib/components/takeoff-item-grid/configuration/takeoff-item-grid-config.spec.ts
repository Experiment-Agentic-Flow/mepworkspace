import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, isNumber, TranslocoService } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './takeoff-item-grid-config';
import { OriginTypeTranslated, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('TakeoffItemGridConfig', () => {
  const stateServiceStub = MockService(StateService, {
    userId$: EMPTY,
  });

  const origin: OriginTypeTranslated[] = [
    {
      key: 'Manual',
      translation: 'Manual',
    },
    {
      key: '3D Model',
      translation: '3D Model',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TakeoffItemGridConfig,
        TakeoffItemGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = [
      'itemDescription',
      'itemType',
      'origin',
      'documentName',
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

  it('should set grid state key with user id', () => {
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of('1');

    const config = TestBed.inject(TakeoffItemGridConfig);
    expect(config.options).toBeDefined();
    expect(config.options.stateStoring.storageKey).toEqual('takeoff-manager-grid-user-state-1');
  });

  it('should show the origin value in the alphabetical order', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = (text) => {
      if (text === 'quantityTakeoffFeature.origin.manual') {
        return <any>'Manual';
      }
      if (text === 'quantityTakeoffFeature.origin.model3D') {
        return <any>'3D Model';
      }
    };
    const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
    const originColumn = gridConfigFactory.options.columns.find((column) => column.name === 'origin');
    const dataSource = originColumn.lookup.dataSource as (options: { data?: any; key?: any }) => {
      data: { origin: 'Manual' };
    };
    const source = dataSource ? dataSource({ data: ['Origin', '=', 'Manual'] }) : [];

    const result = gridConfigFactory.getOriginValues();
    expect(result).toEqual(origin);
  });
  it('should show the origin value null', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = (text) => {
      if (text === 'quantityTakeoffFeature.origin.manual') {
        return <any>'Manual';
      }
      if (text === 'quantityTakeoffFeature.origin.model3D') {
        return <any>'3D Model';
      }
    };
    const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
    const originColumn = gridConfigFactory.options.columns.find((column) => column.name === 'origin');
    const dataSource = originColumn.lookup.dataSource as (options: { data?: any; key?: any }) => {
      data: { origin: 'Manual' };
    };
    const source = dataSource ? dataSource({}) : [];

    const result = gridConfigFactory.getOriginValues();
    expect(result).toEqual(origin);
  });
});
