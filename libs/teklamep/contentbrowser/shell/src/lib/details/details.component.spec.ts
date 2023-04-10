/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { DetailsComponent } from './details.component';
import { using } from 'jasmine-test-cases';
import { EntityListMocks } from '@hcworkspace/teklamep/shared/entity-list';
import { EntityState } from '../+state/content-browser.reducer';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AdditionalFilter, ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClient } from '@angular/common/http';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { BehaviorSubject, of } from 'rxjs';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterManager } from './filter-manager';
import { FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { ValveMapper } from './categories/valve-mapper';
import { PumpMapper } from './categories/pump-mapper';
import { DefaultMapper } from './categories/default-mapper';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { CbSliderFilter } from '../models/content-browser-filters';
import { FloorFCUMapper } from './categories/floorFCU-mapper';
import { RadiatorMapper } from './categories/radiator-mapper';
import { ExpansionTankMapper } from './categories/expansion-tank-mapper';
import { HeatExchangerMapper } from './categories/heat-exchanger-mapper';
import { AccessoriesMapper } from './categories/accessories-mapper';
import { ManifoldMapper } from './categories/manifold-mapper';
import { AirCurtainMapper } from './categories/air-curtain-mapper';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { BoilerMapper } from './categories/boiler-mapper';
import { ChillerMapper } from './categories/chiller-mapper';
import { DetailComponentMocks } from './test.mocks';

describe('DetailsComponent', () => {
  let service: ContentDataService;
  let component: DetailsComponent;
  let fixture: ComponentFixture<DetailsComponent>;
  let contentBrowserFacade: ContentBrowserFacade;
  let store;
  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    Entity: {
      editEntity: undefined,
      selectedEntity: undefined,
      filters: undefined,
      isViewCreated: false,
    },
  };

  const dataSourceMock = [
    {
      data: undefined,
      label: 'Manufacturers',
      propertyPath: ComponentPropertyPathConstants.ManufacturerNamePath,
      isStabiProperty: false,
    },
    {
      data: undefined,
      label: 'Product Series',
      propertyPath: ComponentPropertyPathConstants.productSeriesPath,
      isStabiProperty: true,
    },
    {
      data: undefined,
      label: 'Diameters',
      propertyPath: ComponentPropertyPathConstants.diameter1DescriptionPath,
      isStabiProperty: true,
    },
  ];
  const filterManager = new FilterManager(
    new FilterData(),
    service,
    DetailComponentMocks.mockedFilterProperties,
    contentBrowserFacade
  );
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DetailsComponent],
      providers: [
        {
          provide: FilterManager,
          useFactory: () => filterManager,
        },
        ContentDataService,
        provideMockStore({ initialState: mockedState }),
        { provide: 'topazV3ApiUrl', useValue: 'mockedURL' },
        { provide: 'predefinedServiceUrl', useValue: 'mockedURL' },
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
      ],
      imports: [HttpClientTestingModule],
    }).compileComponents();
    store = TestBed.inject<Store<{ Entity: EntityState; Error: fromSharedState.ErrorState }>>(Store) as MockStore<{
      Entity: EntityState;
      Error: fromSharedState.ErrorState;
    }>;
    service = TestBed.inject(ContentDataService);
    TestBed.inject(HttpClient);
    fixture = TestBed.createComponent(DetailsComponent);
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit with editMode', () => {
    component.firstTimeEdit = false;
    const testEditEntity = {
      componentId: 'componentId',
    };
    contentBrowserFacade.editEntity$ = new BehaviorSubject(testEditEntity);
    spyOn(component as any, 'setError').and.callFake(() => {});
    spyOn(component as any, 'setFilterProperties').and.callFake(() => {});
    spyOn(component as any, 'setViewCreationEmitter').and.callFake(() => {});
    spyOn((component as any).dataService, 'setImageAndGeometry').and.callFake(() => {});
    spyOn(contentBrowserFacade.editEntity$, 'pipe').and.callThrough();
    spyOn(service, 'setImageAndTrimbimFromFileResponse');
    spyOn(UserConfig, 'resetEditTrimbleId');
    spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue('testId');

    component.ngOnInit();

    expect(component.editProduct).toEqual(testEditEntity);
    expect(component.firstTimeEdit).toBeTruthy();
    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).setFilterProperties).toHaveBeenCalledTimes(1);
    expect((component as any).setViewCreationEmitter).toHaveBeenCalledTimes(1);
    expect(contentBrowserFacade.editEntity$.pipe).toHaveBeenCalledTimes(2);
    expect(UserConfig.resetEditTrimbleId).toHaveBeenCalledTimes(1);
  });

  [
    { isChecked: true, expectedIsChecked: false },
    { isChecked: false, expectedIsChecked: true },
  ].forEach((args) => {
    it('toggleFilters', () => {
      component.isChecked = args.isChecked;

      component.toggleFilters();

      expect(component.isChecked).toEqual(args.expectedIsChecked);
    });
  });

  [
    { width: 980, height: 500, isChecked: false, expected: true },
    { width: 980, height: 600, isChecked: false, expected: true },
    { width: 1000, height: 600, isChecked: true, expected: false },
  ].forEach((args) => {
    it('hideFilters', () => {
      component.isChecked = args.isChecked;
      spyOnProperty(window, 'innerWidth').and.returnValue(args.width);
      spyOnProperty(window, 'innerHeight').and.returnValue(args.height);

      const result = component.hideFilters();

      expect(result).toEqual(args.expected);
    });
  });

  it('initializeFilters', () => {
    const valveMapper = new ValveMapper(null);
    spyOn(valveMapper, 'createCategoryFilters').and.callFake(() => {});
    const testFilters = { ...DetailComponentMocks.mockedFilterProperties, manufacturers: [] };
    component.filterProperties = testFilters;
    const facadeSpy = spyOn(contentBrowserFacade, 'createView').and.callFake(() => {});
    spyOn(component as any, 'createCategoryMapper').and.returnValue(valveMapper);
    component.initializeFilters();
    expect(component.filterManager).toBeDefined();
    expect(component.showListProperties.length).toBeGreaterThan(0);
    expect(component.showDetailProperties.length).toBeGreaterThan(0);
    expect((component as any).createCategoryMapper).toHaveBeenCalledTimes(1);
    expect(valveMapper.createCategoryFilters).toHaveBeenCalledTimes(1);
    expect(facadeSpy).toHaveBeenCalledWith(testFilters);
  });

  [
    { viewCreatedState: true, expectedState: true },
    { viewCreatedState: false, expectedState: false },
  ].forEach((args) => {
    it('setViewCreationEmitter', () => {
      spyOn(component, 'disableUiInteractions');
      store.setState({
        ...mockedState,
        Entity: {
          ...mockedState.Entity,
          isViewCreated: args.viewCreatedState,
        },
      });
      (component as any).setViewCreationEmitter();
      expect(component.viewCreationEmitter.isStopped).toEqual(args.expectedState);
    });
  });

  it('setFilterProperties', () => {
    spyOn(component, 'resetEntityList');
    spyOn(component, 'initializeFilters');

    store.setState({
      ...mockedState,
      Entity: {
        ...mockedState.Entity,
        filters: DetailComponentMocks.mockedFilterProperties,
      },
    });

    store.setState({
      ...mockedState,
      Entity: {
        ...mockedState.Entity,
        filters: DetailComponentMocks.mockedFilterProperties,
      },
    });

    store.setState({
      ...mockedState,
      Entity: {
        ...mockedState.Entity,
        filters: null,
      },
    });

    expect(component.resetEntityList).toHaveBeenCalledTimes(3);
    expect(component.initializeFilters).toHaveBeenCalledTimes(2);
  });

  using
    .cases([{ error: 'errorMock' }, 2], [{ error: undefined }, 0])
    .it('setError', (errorState, expectedDisableCalls) => {
      spyOn(component, 'disableUiInteractions');
      store.setState({
        ...mockedState,
        Error: errorState,
      });
      (component as any).setError();
      expect(component.disableUiInteractions).toHaveBeenCalledTimes(expectedDisableCalls);
    });

  [
    {
      productType: 'Ball Valve',
      class: ValveMapper,
    },
    {
      productType: 'Mixing Valve',
      class: ValveMapper,
    },
    {
      productType: 'Single Pump',
      class: PumpMapper,
    },
    {
      productType: 'Double Pump',
      class: PumpMapper,
    },
    {
      productType: 'Floor FCU',
      class: FloorFCUMapper,
    },
    {
      productType: 'Radiator',
      class: RadiatorMapper,
    },
    {
      productType: 'Expansion Tank',
      class: ExpansionTankMapper,
    },
    {
      productType: 'Heat Exchanger',
      class: HeatExchangerMapper,
    },
    {
      productType: 'Filter - Drier',
      class: AccessoriesMapper,
    },
    {
      productType: 'Flow Meter',
      class: AccessoriesMapper,
    },
    {
      productType: 'Meter in Pipe',
      class: AccessoriesMapper,
    },
    {
      productType: 'Manifold',
      class: ManifoldMapper,
    },
    {
      productType: 'Air Curtain',
      class: AirCurtainMapper,
    },
    {
      productType: 'Boiler',
      class: BoilerMapper,
    },
    {
      productType: 'Chiller',
      class: ChillerMapper,
    },
    {
      productType: 'Expansion Unit',
      class: ExpansionTankMapper,
    },
    {
      productType: 'Surge Tank',
      class: ExpansionTankMapper,
    },
    {
      productType: 'Unknown',
      class: DefaultMapper,
    },
  ].forEach((args) => {
    it('createCategoryMapper', () => {
      component.filterProperties = { ...DetailComponentMocks.mockedFilterProperties, productType: args.productType };
      component.filterManager = filterManager;

      const result = (component as any).createCategoryMapper();

      expect(result instanceof args.class).toBeTruthy();
    });
  });

  using
    .cases(
      [
        {
          data: [
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
          ],
          usedFilters: DetailComponentMocks.mockedFilterProperties,
        },
        {
          entitiesResulted: [
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
          ],
          isNextPage: true,
        },
      ],
      [
        {
          data: [
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
            EntityListMocks.parsedValve,
          ],
          usedFilters: undefined,
        },
        {
          entitiesResulted: null,
          isNextPage: true,
        },
      ]
    )
    .it('loadCallback', async (data, expectedResult) => {
      component.viewCreationEmitter.complete();
      component.firstTimeEdit = false;
      component.filterProperties = DetailComponentMocks.mockedFilterProperties;
      spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve(data));
      const result = await component.loadCallback();
      expect(result).toEqual(expectedResult);
    });

  it('loadCallback with viewCreationEmitter', async () => {
    const data = {
      data: [
        EntityListMocks.parsedValve,
        EntityListMocks.parsedValve,
        EntityListMocks.parsedValve,
        EntityListMocks.parsedValve,
      ],
      usedFilters: undefined,
    };
    const expectedResult = {
      entitiesResulted: null,
      isNextPage: true,
    };
    component.firstTimeEdit = false;
    component.filterProperties = DetailComponentMocks.mockedFilterProperties;
    spyOn(component.viewCreationEmitter, 'toPromise').and.returnValue(Promise.resolve());
    spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve(data));
    const result = await component.loadCallback();
    expect(result).toEqual(expectedResult);
    expect(component.viewCreationEmitter.toPromise).toHaveBeenCalledTimes(1);
  });

  [
    {
      data: {
        data: [{ ...EntityListMocks.parsedValve, componentId: 'id1' }],
        usedFilters: DetailComponentMocks.mockedFilterProperties,
      },
      expectedResult: {
        entitiesResulted: [
          { ...EntityListMocks.parsedValve, componentId: 'id2' },
          { ...EntityListMocks.parsedValve, componentId: 'id1' },
        ],
        isNextPage: true,
      },
      editEntity: { ...EntityListMocks.parsedValve, componentId: 'id2' },
      pagesize: 11,
    },
    {
      data: {
        data: [
          { ...EntityListMocks.parsedValve, componentId: 'id1' },
          { ...EntityListMocks.parsedValve, componentId: 'id1' },
        ],
        usedFilters: DetailComponentMocks.mockedFilterProperties,
      },
      expectedResult: {
        entitiesResulted: [
          { ...EntityListMocks.parsedValve, componentId: 'id2' },
          { ...EntityListMocks.parsedValve, componentId: 'id1' },
        ],
        isNextPage: true,
      },
      editEntity: { ...EntityListMocks.parsedValve, componentId: 'id2' },
      pagesize: 2,
    },
    {
      data: {
        data: [{ ...EntityListMocks.parsedValve, componentId: 'id1' }],
        usedFilters: DetailComponentMocks.mockedFilterProperties,
      },
      expectedResult: {
        entitiesResulted: [{ ...EntityListMocks.parsedValve, componentId: 'id1' }],
        isNextPage: true,
      },
      editEntity: { ...EntityListMocks.parsedValve, componentId: 'id1' },
      pagesize: 11,
    },
  ].forEach((args) => {
    it('loadCallback with editProduct', async () => {
      component.viewCreationEmitter.complete();
      component.pageSize = args.pagesize;
      component.firstTimeEdit = true;
      component.editProduct = args.editEntity;
      component.filterProperties = DetailComponentMocks.mockedFilterProperties;
      spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve(args.data));
      const result = await component.loadCallback();
      expect(result).toEqual(args.expectedResult);
    });
  });

  it('loadCallBack Error', async () => {
    component.currentError = { error: 'mock', message: 'mock' };
    const result = await component.loadCallback();
    expect(result).toBeUndefined();
  });

  it('loadCallBack Get data error', async () => {
    component.viewCreationEmitter.complete();
    spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.reject('error'));
    spyOn((component as any).contentBrowserFacade, 'displayError');
    const result = await component.loadCallback();
    expect(result).toBeUndefined();
    expect((component as any).contentBrowserFacade.displayError).toHaveBeenCalledTimes(1);
  });

  it('loadCallBack No data warning', async () => {
    component.viewCreationEmitter.complete();
    spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve({ data: [] }));
    spyOn((component as any).contentBrowserFacade, 'displayWarning');
    const result = await component.loadCallback();
    expect(result.entitiesResulted).toEqual([]);
    expect((component as any).contentBrowserFacade.displayWarning).toHaveBeenCalledWith(errorUtil.noDataWarning);
  });

  it('selectEntity - already has geometry', () => {
    const entity = { image: 'test', trimbimUrl: 'test', displayText: undefined };
    spyOn(service, 'setImageAndGeometry').and.callFake(() => {});
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.selectEntity(entity);

    expect(component.product).toEqual(entity);
  });

  it('selectEntity - undefined entity', () => {
    const entity = undefined;
    spyOn(service, 'setImageAndGeometry').and.callFake(() => {});
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.selectEntity(entity);

    expect(component.product).toBe(undefined);
  });
  [
    {
      trimbimUrl: 'trimbimUrl',
      imageUrl: 'imageUrl',
      displayText: undefined,
    },
    {
      trimbimUrl: undefined,
      imageUrl: undefined,
      displayText: 'noGeometry',
    },
  ].forEach((testCase) => {
    it('selectEntity - no geoemtry', () => {
      const entity = { id: 'someId' };
      spyOn(service, 'setImageAndGeometry').and.callFake((product: any) => {
        product.trimbimUrl = testCase.trimbimUrl;
        product.image = testCase.imageUrl;
        product.displayText = testCase.displayText;
      });
      spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

      component.selectEntity(entity);

      expect(component.product.image).toEqual(testCase.imageUrl);
      expect(component.product.trimbimUrl).toEqual(testCase.trimbimUrl);
    });
  });

  it('disableUiInteractions', () => {
    const spy = spyOn(component, 'resetEntityList');
    component.disableUiInteractions();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('resetEntityList', () => {
    const spy = spyOn(component.resetEntityListSubject, 'next');
    component.resetEntityList();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(component.product).toEqual(undefined);
    expect(component.currentIndex).toEqual(1);
  });

  using
    .cases(
      [
        {
          selection: {
            name: 'product series',
          },
          filter: dataSourceMock[1],
        },
        1,
        1,
        1,
      ],
      [
        {
          selection: [{ name: 'diameter1' }, { name: 'diameter2' }],
          filter: dataSourceMock[2],
        },
        1,
        1,
        1,
      ],
      [
        {
          selection: undefined,
          filter: undefined,
        },
        0,
        0,
        0,
      ],
      [
        {
          selection: undefined,
          filter: dataSourceMock[2],
        },
        1,
        1,
        1,
      ]
    )
    .it(
      'updateFilters',
      (event, updateAvailableFilterDataCalls, facadeUpdateFiltersCallTimes, trackFiltersCalltimes) => {
        component.filterManager = filterManager;
        component.filterProperties = {
          ...DetailComponentMocks.mockedFilterProperties,
          additionalFilters: [
            new AdditionalFilter(
              PropertyConstants.diameter1Description,
              PropertyConstants.stabiFilterDiameter1Description,
              ComponentPropertyPathConstants.diameter1DescriptionPath
            ),
            new AdditionalFilter(
              PropertyConstants.productSeries,
              PropertyConstants.stabiFilterProductSeries,
              ComponentPropertyPathConstants.productSeriesPath
            ),
          ],
        };
        ContentDataService.components.haveloaded = true;
        component.filterData.dataSource = dataSourceMock;
        spyOn(contentBrowserFacade, 'updateFilters').and.callFake(() => {});
        spyOn(component, 'trackFilters').and.callFake(() => {});
        spyOn(component.filterManager, 'updateAvailableFilterData').and.callFake(() => {});

        component.updateFilters(event);

        expect(contentBrowserFacade.updateFilters).toHaveBeenCalledTimes(facadeUpdateFiltersCallTimes);
        expect(component.filterManager.updateAvailableFilterData).toHaveBeenCalledTimes(updateAvailableFilterDataCalls);
        expect(component.trackFilters).toHaveBeenCalledTimes(trackFiltersCalltimes);
      }
    );

  it('updateFilters - ComponentsNotLoaded', () => {
    component.filterManager = filterManager;
    const event = {
      selection: [{ name: 'diameter1' }, { name: 'diameter2' }],
      filter: new CbSliderFilter('TEST', ComponentPropertyPathConstants.diameter1DescriptionPath),
    };
    component.filterProperties = {
      ...DetailComponentMocks.mockedFilterProperties,
      additionalFilters: [
        new AdditionalFilter(
          PropertyConstants.diameter1Description,
          PropertyConstants.stabiFilterDiameter1Description,
          ComponentPropertyPathConstants.diameter1DescriptionPath
        ),
        new AdditionalFilter(
          PropertyConstants.productSeries,
          PropertyConstants.stabiFilterProductSeries,
          ComponentPropertyPathConstants.productSeriesPath
        ),
      ],
    };
    ContentDataService.components.haveloaded = false;
    component.filterData.dataSource = dataSourceMock;
    spyOn(contentBrowserFacade, 'updateFilters').and.callFake(() => {});
    spyOn(component.filterManager, 'updateAvailableFilterData').and.callFake(() => {});

    component.updateFilters(event);

    expect(contentBrowserFacade.updateFilters).toHaveBeenCalledTimes(1);
    expect(component.filterManager.updateAvailableFilterData).toHaveBeenCalledTimes(0);
  });

  [
    {
      selection: 'selection',
      filter: { filterType: FilterType.CheckboxDropdown, label: 'manufacturers' },
      expectedTrackEvent: 'Selected manufacturers filter',
      expectedFilterType: FilterType[FilterType.CheckboxDropdown],
    },
    {
      selection: undefined,
      filter: { filterType: FilterType.SearchDropdown, label: 'manufacturers' },
      expectedTrackEvent: 'Deselected manufacturers filter',
      expectedFilterType: FilterType[FilterType.SearchDropdown],
    },
  ].forEach((args) => {
    it('trackFilters', () => {
      spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

      component.trackFilters(args.selection, args.filter as any);

      expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(args.expectedTrackEvent, {
        [AptrinsicConstants.filterType]: args.expectedFilterType,
        [AptrinsicConstants.selectedFilterValues]: args.selection,
      });
    });
  });

  it('resetFiltersTrack', () => {
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.resetFiltersTrack();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicConstants.resetFilters,
      {}
    );
  });

  it('switchToImageOr3dTrack', () => {
    const option = 'someOption';

    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.switchToImageOr3dTrack(option);

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicConstants.switchToImageOr3D(option),
      {}
    );
  });
});
