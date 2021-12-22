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
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { HttpClient } from '@angular/common/http';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { EMPTY, of } from 'rxjs';
import { DropdownFilter, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { ComponentPropertyPathConstants, FileResponse } from '@hcworkspace/teklamep/shared/content-service';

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initializeFilters', () => {
    const expectedFiltersLength = 3;
    const testFilter = new DropdownFilter();
    component.filterProperties = { ...mockedFilterProperties, manufacturers: [] };
    const spy = spyOn(component as any, 'createDropdownFilter').and.returnValue(testFilter);

    component.initializeFilters();

    expect(component.filterData.dataSource.length).toEqual(expectedFiltersLength);
    expect(spy).toHaveBeenCalledTimes(expectedFiltersLength);
  });

  it('initializeFilters with data', () => {
    const expectedFiltersLength = 3;
    const manufacturers = ['manufacturer1', 'manufacturer2'];
    const productSeries = ['productSeries1', 'productSeries2'];
    const diameters = ['diameter1', '2DN', "1''"];
    component.filterProperties = { ...mockedFilterProperties, manufacturers: [] };
    spyOn((component as any).dataService, 'getAllManufacturersForFilters').and.returnValue(of(manufacturers));
    spyOn((component as any).dataService, 'getAllProductSeries').and.returnValue(of(productSeries));
    spyOn((component as any).dataService, 'getAllDiameters').and.returnValue(of(diameters));
    spyOn(component as any, 'createDropdownFilter').and.callThrough();

    component.initializeFilters();

    expect(component.filterData.dataSource.length).toEqual(expectedFiltersLength);
    expect((component as any).createDropdownFilter).toHaveBeenCalledTimes(expectedFiltersLength);
    expect((component as any).dataService.getAllManufacturersForFilters).toHaveBeenCalledTimes(1);
    expect((component as any).dataService.getAllProductSeries).toHaveBeenCalledTimes(1);
    expect((component as any).dataService.getAllDiameters).toHaveBeenCalledTimes(1);
  });

  it('initializeFilters with manufacturers', () => {
    const expectedFiltersLength = 2;
    component.filterProperties = mockedFilterProperties;
    const testFilter = new DropdownFilter();
    const spy = spyOn(component as any, 'createDropdownFilter').and.returnValue(testFilter);

    component.initializeFilters();

    expect(component.filterData.dataSource.length).toEqual(expectedFiltersLength);
    expect(spy).toHaveBeenCalledTimes(expectedFiltersLength);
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
    .cases(['VALVE', mapper.valvesDetailsMap], ['PUMP', mapper.pumpsDetailsMap])
    .it('mapEntity', (category, expectedMap) => {
      (component as any).mapEntity(category);
      expect(component.showDetailProperties).toEqual(expectedMap);
    });

  using
    .cases(['VALVE', mapper.valvesListMap], ['PUMP', mapper.pumpsListMap])
    .it('setShowListProperties', (category, expectedMap) => {
      mockedFilterProperties['productType'] = category;
      (component as any).filterProperties = mockedFilterProperties;
      (component as any).setShowListProperties();
      expect(component.showListProperties).toEqual(expectedMap);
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
      const spy = spyOn(component as any, 'mapEntity').and.callFake(() => {});

      component.selectEntity(entity);

      expect(spy).toHaveBeenCalledTimes(expectedCalls);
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
        spyOn(component as any, 'mapEntity').and.callFake(() => {});
        spyOn(service, 'getStabiContributors').and.returnValue(stabiContributors);
        spyOn(service, 'getComponentFiles').and.returnValue(of(fileResponse));

        component.selectEntity(entity);

        expect((component as any).mapEntity).toHaveBeenCalledTimes(1);
        expect(service.getStabiContributors).toHaveBeenCalledTimes(1);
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
          updateAvailableFilterDataCalls: 1,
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
          updateAvailableFilterDataCalls: 1,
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
          updateAvailableFilterDataCalls: 1,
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
          updateAvailableFilterDataCalls: 0,
        },
      ]
    )
    .it('updateFilters', (event, calls) => {
      ContentDataService.components.haveloaded = true;
      component.filterData.dataSource = dataSourceMock;
      spyOn(contentBrowserFacade, 'updateManufacturers').and.callFake(() => {});
      spyOn(contentBrowserFacade, 'updateProductSeries').and.callFake(() => {});
      spyOn(contentBrowserFacade, 'updateDiameter').and.callFake(() => {});
      spyOn(component as any, 'updateAvailableFilterData').and.callFake(() => {});

      component.updateFilters(event);

      expect(contentBrowserFacade.updateManufacturers).toHaveBeenCalledTimes(calls.manufacturersCalls);
      expect(contentBrowserFacade.updateProductSeries).toHaveBeenCalledTimes(calls.productSeriesCalls);
      expect(contentBrowserFacade.updateDiameter).toHaveBeenCalledTimes(calls.diametersCalls);
      expect((component as any).updateAvailableFilterData).toHaveBeenCalledTimes(calls.updateAvailableFilterDataCalls);
    });

  using
    .cases(
      ['test', ['test']],
      [
        ['test1', 'test2'],
        ['test1', 'test2'],
      ]
    )
    .it('updateAvailableFilterData-FirstSelection', (selection, expectedSelection) => {
      const propertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
      const isStabiProperty = false;
      const selectionfilter = {};

      spyOn(component.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

      (component as any).updateAvailableFilterData(propertyPath, isStabiProperty, selection, selectionfilter);

      expect(component.selectedPropertyFilters.length).toEqual(1);
      expect(component.selectedPropertyFilters[0].isStabiProperty).toEqual(false);
      expect(component.selectedPropertyFilters[0].propertyPath).toEqual(propertyPath);
      expect(component.selectedPropertyFilters[0].values).toEqual(expectedSelection);
      expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
      expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
        filters: [component.selectedPropertyFilters[0]],
        selectionFilter: selectionfilter,
        resetFilters: false,
      });
    });

  using
    .cases(
      ['test', ['test']],
      [
        ['test1', 'test2'],
        ['test1', 'test2'],
      ]
    )
    .it('updateAvailableFilterData-ChangingSelection', (selection, expectedSelection) => {
      const propertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
      component.selectedPropertyFilters.push({ isStabiProperty: false, propertyPath, values: ['someValue'] });
      const isStabiProperty = false;
      const selectionfilter = {};

      spyOn(component.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

      (component as any).updateAvailableFilterData(propertyPath, isStabiProperty, selection, selectionfilter);

      expect(component.selectedPropertyFilters.length).toEqual(1);
      expect(component.selectedPropertyFilters[0].isStabiProperty).toEqual(false);
      expect(component.selectedPropertyFilters[0].propertyPath).toEqual(propertyPath);
      expect(component.selectedPropertyFilters[0].values).toEqual(expectedSelection);
      expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
      expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
        filters: component.selectedPropertyFilters,
        selectionFilter: selectionfilter,
        resetFilters: true,
      });
    });

  using.cases([''], [[]], [undefined]).it('updateAvailableFilterData-Deselection', (selection) => {
    const propertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    component.selectedPropertyFilters.push({ isStabiProperty: false, propertyPath, values: ['someValue'] });
    const isStabiProperty = false;
    const selectionfilter = {};

    spyOn(component.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

    (component as any).updateAvailableFilterData(propertyPath, isStabiProperty, selection, selectionfilter);

    expect(component.selectedPropertyFilters.length).toEqual(0);
    expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
    expect(component.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
      filters: component.selectedPropertyFilters,
      selectionFilter: selectionfilter,
      resetFilters: true,
    });
  });

  it('createDropdownFilter', () => {
    const filterType = FilterType.CheckboxDropdown;
    const filterLabel = 'Label';
    const getDataFunction = EMPTY;
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;

    const filter = (component as any).createDropdownFilter(
      filterType,
      filterLabel,
      getDataFunction,
      filterPropertyPath,
      isfilterPropertyStabi
    );

    expect(filter).toBeDefined();
    expect(filter.filterType).toEqual(filterType);
    expect(filter.label).toEqual(filterLabel);
  });

  it('filterDisabledFields-noChange', () => {
    const filter = new DropdownFilter();
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;
    const data = {
      filters: [],
      selectionFilter: filter,
      resetFilters: false,
    };

    spyOn(component as any, 'getAvailableProperties').and.callFake(() => {});

    (component as any).filterDisabledFields(filter, filterPropertyPath, isfilterPropertyStabi, data);

    expect((component as any).getAvailableProperties).toHaveBeenCalledTimes(0);
  });

  it('filterDisabledFields-allItemsAvailable', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: true, id: 'someID2', displayName: 'item2', originalName: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;
    const selectionFilter = filter;
    const data = {
      filters: [],
      selectionFilter: selectionFilter,
      resetFilters: true,
    };

    spyOn(component as any, 'getAvailableProperties').and.returnValue(['item1', 'item2']);

    (component as any).filterDisabledFields(filter, filterPropertyPath, isfilterPropertyStabi, data);

    expect((component as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      expect(item.disabled).toBeFalsy();
    });
  });

  it('filterDisabledFields-onlyFilterItemsAvailable', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: true, id: 'someID2', displayName: 'item2', originalName: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;
    const selectionFilter = new DropdownFilter();
    const data = {
      filters: [{ values: ['1', '2'] }],
      selectionFilter: selectionFilter,
      resetFilters: false,
    };
    component.selectedPropertyFilters.push({
      isStabiProperty: false,
      propertyPath: filterPropertyPath,
      values: ['item1'],
    });

    spyOn(component as any, 'getAvailableProperties').and.returnValue([]);

    (component as any).filterDisabledFields(filter, filterPropertyPath, isfilterPropertyStabi, data);

    expect((component as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      if (item.displayName === 'item1') {
        expect(item.disabled).toBeFalsy();
      } else {
        expect(item.disabled).toBeTruthy();
      }
    });
  });

  it('filterDisabledFields-filterAlreadyDisabledItems', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: false, id: 'someID2', displayName: 'item2', originalName: 'item2' },
      { disabled: false, id: 'someID3', displayName: 'item3', originalName: 'item3' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;
    const selectionFilter = new DropdownFilter();
    const data = {
      filters: [],
      selectionFilter: selectionFilter,
      resetFilters: false,
    };

    spyOn(component as any, 'getAvailableProperties').and.returnValue(['item1', 'item2']);

    (component as any).filterDisabledFields(filter, filterPropertyPath, isfilterPropertyStabi, data);

    expect((component as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      if (item.displayName === 'item2') {
        expect(item.disabled).toBeFalsy();
      } else {
        expect(item.disabled).toBeTruthy();
      }
    });
  });

  it('getAvailableProperties', () => {
    ContentDataService.components.items = [
      {
        product: {
          manufacturerName: 'manufacturer2',
          productName: 'name',
          productClass: 'class',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          productName: 'name',
          productClass: 'class',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          productName: 'name2',
          productClass: 'class',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer3',
          productName: 'name3',
          productClass: 'class',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          productName: 'name3',
          productClass: 'class',
        },
      },
    ];
    const filtersParam: { propertyPath: string; isStabiProperty: boolean; values: string[] }[] = [
      {
        propertyPath: ComponentPropertyPathConstants.ManufacturerNamePath,
        isStabiProperty: false,
        values: ['manufacturer'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductNamePath,
        isStabiProperty: false,
        values: ['name', 'name3'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductClassPath,
        isStabiProperty: false,
        values: ['class'],
      },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const isfilterPropertyStabi = false;

    const result = (component as any).getAvailableProperties(filtersParam, filterPropertyPath, isfilterPropertyStabi);

    expect(result).toEqual(['manufacturer2', 'manufacturer', 'manufacturer3', 'manufacturer']);
  });
});
