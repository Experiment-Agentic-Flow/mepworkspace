/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as mapper from './entity-mapper';
import { DetailsComponent } from './details.component';
import { using } from 'jasmine-test-cases';
import { EntityListMocks } from '@hcworkspace/teklamep/shared/entity-list';
import { EntityState } from '../+state/content-browser.reducer';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClient } from '@angular/common/http';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { of } from 'rxjs';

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
    },
  };
  const mockedFilterProperties = {
    manufacturers: ['mockedManufacturer'],
    discipline: 'mockedDiscipline',
    componentGroup: 'mockedGroup',
    productType: 'mockedProductType',
    productSeries: 'mockedProductSeries',
    diameter: 'mockedDiameter',
  };
  const dataSourceMock = [
    {
      data: undefined,
      label: 'Manufacturers',
    },
    {
      data: undefined,
      label: 'Product Series',
    },
    {
      data: undefined,
      label: 'Diameters',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DetailsComponent],
      providers: [
        ContentDataService,
        provideMockStore({ initialState: mockedState }),
        { provide: 'topazV3ConsumerUrl', useValue: 'mockedURL' },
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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initializeFilters', () => {
    const expectedFiltersLength = 3;
    component.filterProperties = { ...mockedFilterProperties, manufacturers: [] };
    spyOn(service, 'getAllManufacturersForFilters').and.returnValue(Promise.resolve(['manufacturerMock']));
    spyOn(service, 'getAllProductSeries').and.returnValue(Promise.resolve(['productSeriesMock']));
    spyOn(service, 'getAllDiameters').and.returnValue(Promise.resolve(['diametersMock']));

    component.initializeFilters();

    expect(component.filterData.dataSource.length).toEqual(expectedFiltersLength);
    expect(service.getAllManufacturersForFilters).toHaveBeenCalledTimes(1);
    expect(service.getAllProductSeries).toHaveBeenCalledTimes(1);
    expect(service.getAllDiameters).toHaveBeenCalledTimes(1);
  });

  it('initializeFilters with manufacturers', () => {
    const expectedFiltersLength = 2;
    component.filterProperties = mockedFilterProperties;
    spyOn(service, 'getAllManufacturersForFilters').and.returnValue(Promise.resolve(['manufacturerMock']));
    spyOn(service, 'getAllProductSeries').and.returnValue(Promise.resolve(['productSeriesMock']));
    spyOn(service, 'getAllDiameters').and.returnValue(Promise.resolve(['diametersMock']));

    component.initializeFilters();

    expect(component.filterData.dataSource.length).toEqual(expectedFiltersLength);
    expect(service.getAllManufacturersForFilters).toHaveBeenCalledTimes(0);
    expect(service.getAllProductSeries).toHaveBeenCalledTimes(1);
    expect(service.getAllDiameters).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [Promise.reject(['manufacturerMock']), Promise.resolve(['productSeriesMock']), Promise.resolve(['diameters'])],
      [Promise.resolve(['manufacturerMock']), Promise.reject(['productSeriesMock']), Promise.resolve(['diameters'])],
      [Promise.resolve(['manufacturerMock']), Promise.resolve(['productSeriesMock']), Promise.reject(['diameters'])]
    )
    .it('initializeFilters with errors', (manufacturers, productSeries, diameters) => {
      component.filterProperties = { ...mockedFilterProperties, manufacturers: [] };
      spyOn(service, 'getAllManufacturersForFilters').and.returnValue(manufacturers);
      spyOn(service, 'getAllProductSeries').and.returnValue(productSeries);
      spyOn(service, 'getAllDiameters').and.returnValue(diameters);

      component.initializeFilters();

      expect(service.getAllManufacturersForFilters).toHaveBeenCalledTimes(1);
      expect(service.getAllProductSeries).toHaveBeenCalledTimes(1);
      expect(service.getAllDiameters).toHaveBeenCalledTimes(1);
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

  using
    .cases(['VALVE', mapper.valvesDetailsMap], ['PUMP', mapper.pumpsDetailsMap], ['FLANGE', mapper.flangeDetailsMap])
    .it('mapEntity', (category, expectedMap) => {
      (component as any).mapEntity(category);
      expect(component.showDetailProperties).toEqual(expectedMap);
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

      var result = await component.loadCallback();

      expect(result).toEqual(expectedResult);
    });

  it('loadCallBack Error', async () => {
    component.currentError = { error: 'mock', message: 'mock' };

    var result = await component.loadCallback();

    expect(result).toBeUndefined();
  });

  using
    .cases(
      [
        { componentId: 0, product: { type: 'testType' } },
        { componentId: 0, files: [{ downloadUrl: 'mockedTrimBimUrl' }, { downloadUrl: 'mockedImageUrl' }] },
        1,
      ],
      [
        { componentId: 1, product: { type: 'testType' } },
        { componentId: 0, files: [{ downloadUrl: 'mockedTrimBimUrl' }, { downloadUrl: 'mockedImageUrl' }] },
        1,
      ],
      [
        { componentId: 0, product: { type: 'testType' } },
        { componentId: 0, files: [{ downloadUrl: 'mockedTrimBimUrl' }, undefined] },
        1,
      ],
      [undefined, undefined, 0]
    )
    .it('selectEntity', (entity, componentFileMock, expectedCalls) => {
      spyOn((component as any).dataService, 'getComponentFiles').and.returnValue(of(componentFileMock));
      spyOn((component as any).contentBrowserFacade, 'changeSelectedEntity').and.callFake(() => {});
      const spy = spyOn(component as any, 'mapEntity').and.callFake(() => {});

      component.selectEntity(entity);

      expect(spy).toHaveBeenCalledTimes(expectedCalls);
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
    expect(component.currentIndex).toEqual(0);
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
        {
          manufacturersCalls: 1,
          productSeriesCalls: 0,
          diametersCalls: 0,
        },
      ],
      [
        {
          selection: {
            name: 'product series',
          },
          filter: dataSourceMock[1],
        },
        {
          manufacturersCalls: 0,
          productSeriesCalls: 1,
          diametersCalls: 0,
        },
      ],
      [
        {
          selection: [{ name: 'diameter1' }, { name: 'diameter2' }],
          filter: dataSourceMock[2],
        },
        {
          manufacturersCalls: 0,
          productSeriesCalls: 0,
          diametersCalls: 1,
        },
      ],
      [
        {
          selection: undefined,
          filter: undefined,
        },
        {
          manufacturersCalls: 0,
          productSeriesCalls: 0,
          diametersCalls: 0,
        },
      ]
    )
    .it('updateFilters', (event, facadeCalls) => {
      component.filterData.dataSource = dataSourceMock;
      spyOn(contentBrowserFacade, 'updateManufacturers').and.callFake(() => {});
      spyOn(contentBrowserFacade, 'updateProductSeries').and.callFake(() => {});
      spyOn(contentBrowserFacade, 'updateDiameter').and.callFake(() => {});

      component.updateFilters(event);

      expect(contentBrowserFacade.updateManufacturers).toHaveBeenCalledTimes(facadeCalls.manufacturersCalls);
      expect(contentBrowserFacade.updateProductSeries).toHaveBeenCalledTimes(facadeCalls.productSeriesCalls);
      expect(contentBrowserFacade.updateDiameter).toHaveBeenCalledTimes(facadeCalls.diametersCalls);
    });
});
