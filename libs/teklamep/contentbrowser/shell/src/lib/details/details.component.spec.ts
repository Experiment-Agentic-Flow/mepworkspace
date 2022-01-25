/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as mapper from './entity-mapper';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { DetailsComponent } from './details.component';
import { using } from 'jasmine-test-cases';
import { EntityListMocks } from '@hcworkspace/teklamep/shared/entity-list';
import { EntityState } from '../+state/content-browser.reducer';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AdditionalFilter, ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClient } from '@angular/common/http';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { of } from 'rxjs';
import {
  ComponentPropertyPathConstants,
  FileResponse,
  PropertyConstants,
} from '@hcworkspace/teklamep/shared/content-service';
import { FilterManager } from './filter-manager';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';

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
      selectedEntity: undefined,
      filters: undefined,
      isViewCreated: false,
    },
  };
  const mockedFilterProperties: FilterProperties = {
    manufacturers: ['mockedManufacturer'],
    discipline: 'mockedDiscipline',
    componentGroup: 'mockedGroup',
    productType: 'mockedProductType',
    additionalFilters: [
      new AdditionalFilter(
        'additionalFilter',
        'additionalFilterProperty',
        { path: 'somePath', contributorName: null },
        'someValue'
      ),
      new AdditionalFilter(
        'additionalFilter2',
        'additionalFilterProperty2',
        { path: 'somePath2', contributorName: null },
        ['someValue1', 'someValue2']
      ),
    ],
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
  const filterManager = new FilterManager(new FilterData(), service, mockedFilterProperties, contentBrowserFacade);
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

  it('initializeFilters', () => {
    const testFilters = { ...mockedFilterProperties, manufacturers: [] };
    component.filterProperties = testFilters;
    const facadeSpy = spyOn(contentBrowserFacade, 'createView').and.callFake(() => {});
    spyOn(component as any, 'mapFiltersAndFields').and.callFake(() => {});
    component.initializeFilters();
    expect(component.filterManager).toBeDefined();
    expect((component as any).mapFiltersAndFields).toHaveBeenCalledTimes(1);
    expect(facadeSpy).toHaveBeenCalledWith(testFilters);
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
      expectedListMap: mapper.valvesListMap,
      expectedDetailsMap: mapper.valvesDetailsMap,
      spyFunction: 'createValveFilters',
      expectedFunction: 'createValveFilters',
    },
    {
      productType: 'Mixing Valve',
      expectedListMap: mapper.valvesListMap,
      expectedDetailsMap: mapper.valvesDetailsMap,
      spyFunction: 'createValveFilters',
      expectedFunction: 'createValveFilters',
    },
    {
      productType: 'Single Pump',
      expectedListMap: mapper.pumpsListMap,
      expectedDetailsMap: mapper.pumpsDetailsMap,
      spyFunction: 'createPumpFilters',
      expectedFunction: 'createPumpFilters',
    },
    {
      productType: 'Double Pump',
      expectedListMap: mapper.pumpsListMap,
      expectedDetailsMap: mapper.pumpsDetailsMap,
      spyFunction: 'createPumpFilters',
      expectedFunction: 'createPumpFilters',
    },
  ].forEach((args) => {
    it('mapFiltersAndFields', () => {
      component.filterProperties = { ...mockedFilterProperties, productType: args.productType };
      component.filterManager = filterManager;
      spyOn(component.filterManager, args.spyFunction as any).and.callFake(() => {});
      (component as any).mapFiltersAndFields();
      expect(component.showListProperties).toEqual(args.expectedListMap);
      expect(component.showDetailProperties).toEqual(args.expectedDetailsMap);
      expect(component.filterManager[args.expectedFunction]).toHaveBeenCalledTimes(1);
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
          usedFilters: mockedFilterProperties,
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
      component.filterProperties = mockedFilterProperties;
      spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve(data));
      const result = await component.loadCallback();
      expect(result).toEqual(expectedResult);
    });

  it('loadCallBack Error', async () => {
    component.currentError = { error: 'mock', message: 'mock' };
    const result = await component.loadCallback();
    expect(result).toBeUndefined();
  });

  it('loadCallBack Get data error', async () => {
    spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.reject('error'));
    spyOn((component as any).contentBrowserFacade, 'displayError');
    const result = await component.loadCallback();
    expect(result).toBeUndefined();
    expect((component as any).contentBrowserFacade.displayError).toHaveBeenCalledTimes(1);
  });

  it('loadCallBack No data warning', async () => {
    spyOn((component as any).dataService, 'getPaginatedDataByFilters').and.returnValue(Promise.resolve({ data: [] }));
    spyOn((component as any).contentBrowserFacade, 'displayWarning');
    const result = await component.loadCallback();
    expect(result.entitiesResulted).toEqual([]);
    expect((component as any).contentBrowserFacade.displayWarning).toHaveBeenCalledWith(errorUtil.noDataWarning);
  });

  using
    .cases(
      [{ componentId: 0, image: 'mockedImageUrl', trimbimUrl: 'mockedTrimbimUrl', product: { type: 'type' } }, 1],
      [{ componentId: 1, image: 'mockedImageUrl', product: { type: 'type' } }, 1],
      [{ componentId: 1, trimbimUrl: 'mockedTrimbimUrl', product: { type: 'type' } }, 1],
      [undefined, 0]
    )
    .it('selectEntity', (entity, expectedCalls) => {
      spyOn((component as any).contentBrowserFacade, 'changeSelectedEntity').and.callFake(() => {});
      component.selectEntity(entity);
      expect(component.representationFiles.image).toEqual(entity?.image);
      expect(component.representationFiles.trimbimUrl).toEqual(entity?.trimbimUrl);
    });

  using
    .cases(
      [[{ fileId: 'id1' }, { fileId: 'id2' }], 'id1', 'id2', 'imageUrl', 'trimbimUrl', 1],
      [[{ fileId: 'id1' }, { fileId: 'id2' }], 'id3', 'id4', undefined, undefined, 1],
      [[], 'id3', 'id4', undefined, undefined, 0]
    )
    .it(
      'selectEntity - no image and trimbim on element',
      (
        stabiFiles,
        fileIdentifier1,
        fileIdentifier2,
        expectedImage,
        expectedTrimbim,
        expectedGetComponentFilesCalls
      ) => {
        const entity = { id: 'someId', product: { type: 'type' } };
        const stabiContributors = {
          files: stabiFiles,
        };
        const fileResponse: FileResponse = {
          itemCount: 2,
          items: [
            {
              identifier: fileIdentifier1,
              item: { downloadUrl: 'trimbimUrl', filePath: 'trimbim.trb', fileId: 'fileId1', md5: 'md51', size: 1 },
            },
            {
              identifier: fileIdentifier2,
              item: { downloadUrl: 'imageUrl', filePath: 'image.png', fileId: 'fileId2', md5: 'md52', size: 1 },
            },
          ],
          missingCount: 0,
          requestCount: 2,
        };
        spyOn((component as any).contentBrowserFacade, 'changeSelectedEntity').and.callFake(() => {});
        spyOn(service, 'getComponentContributors').and.returnValue(stabiContributors);
        spyOn(service, 'getComponentFiles').and.returnValue(of(fileResponse));
        component.selectEntity(entity);
        expect(service.getComponentContributors).toHaveBeenCalledTimes(1);
        expect(service.getComponentFiles).toHaveBeenCalledTimes(expectedGetComponentFilesCalls);
        expect(component.representationFiles.image).toEqual(expectedImage);
        expect(component.representationFiles.trimbimUrl).toEqual(expectedTrimbim);
      }
    );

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
            name: 'manufacturer',
          },
          filter: dataSourceMock[0],
        },
        1,
        1,
      ],
      [
        {
          selection: {
            name: 'product series',
          },
          filter: dataSourceMock[1],
        },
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
      ],
      [
        {
          selection: undefined,
          filter: undefined,
        },
        0,
        0,
      ]
    )
    .it('updateFilters', (event, updateAvailableFilterDataCalls, facadeUpdateFiltersCallTimes) => {
      component.filterManager = filterManager;
      component.filterProperties = {
        ...mockedFilterProperties,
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
      spyOn(component.filterManager, 'updateAvailableFilterData').and.callFake(() => {});
      component.updateFilters(event);
      expect(contentBrowserFacade.updateFilters).toHaveBeenCalledTimes(facadeUpdateFiltersCallTimes);
      expect(component.filterManager.updateAvailableFilterData).toHaveBeenCalledTimes(updateAvailableFilterDataCalls);
    });

  it('updateFilters - ComponentsNotLoaded', () => {
    component.filterManager = filterManager;
    const event = {
      selection: [{ name: 'diameter1' }, { name: 'diameter2' }],
      filter: dataSourceMock[2],
    };
    component.filterProperties = {
      ...mockedFilterProperties,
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
});
