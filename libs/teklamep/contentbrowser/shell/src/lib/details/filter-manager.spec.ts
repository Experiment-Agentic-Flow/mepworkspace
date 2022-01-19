/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { AdditionalFilter, ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { BehaviorSubject } from 'rxjs';
import { DropdownFilter, FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import {
  ComponentPropertyPathConstants,
  ContentService,
  PropertyPath,
} from '@hcworkspace/teklamep/shared/content-service';
import { FilterManager } from './filter-manager';
import { CbDropdownFilter } from '../models/content-browser-filters';
import { ServiceHelper } from 'libs/teklamep/shared/content-service/src/lib/util/service-helpers';

describe('FilterManager', () => {
  let dataSource: FilterData;
  let dataService: ContentDataService = new ContentDataService(new ContentService(new ServiceHelper(null, '')));
  let contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;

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

  beforeEach(() => {
    manager = new FilterManager(dataSource, dataService, mockedFilterProperties, contentBrowserFacade);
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
      const selectionfilter = { propertyPath, isStabiProperty };

      spyOn(manager.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

      (manager as any).updateAvailableFilterData(selection, selectionfilter);

      expect(manager.selectedPropertyFilters.length).toEqual(1);
      expect(manager.selectedPropertyFilters[0].propertyPath).toEqual(propertyPath);
      expect(manager.selectedPropertyFilters[0].values).toEqual(expectedSelection);
      expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
      expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
        filters: [manager.selectedPropertyFilters[0]],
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
      manager.selectedPropertyFilters.push({ propertyPath, values: ['someValue'] });
      const isStabiProperty = false;
      const selectionfilter = { propertyPath, isStabiProperty };

      spyOn(manager.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

      (manager as any).updateAvailableFilterData(selection, selectionfilter);

      expect(manager.selectedPropertyFilters.length).toEqual(1);
      expect(manager.selectedPropertyFilters[0].propertyPath).toEqual(propertyPath);
      expect(manager.selectedPropertyFilters[0].values).toEqual(expectedSelection);
      expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
      expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
        filters: manager.selectedPropertyFilters,
        selectionFilter: selectionfilter,
        resetFilters: true,
      });
    });

  using.cases([''], [[]], [undefined]).it('updateAvailableFilterData-Deselection', (selection) => {
    const propertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    manager.selectedPropertyFilters.push({ propertyPath, values: ['someValue'] });
    const isStabiProperty = false;
    const selectionfilter = { propertyPath, isStabiProperty };

    spyOn(manager.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

    (manager as any).updateAvailableFilterData(selection, selectionfilter);

    expect(manager.selectedPropertyFilters.length).toEqual(0);
    expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
    expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
      filters: manager.selectedPropertyFilters,
      selectionFilter: selectionfilter,
      resetFilters: true,
    });
  });

  it('subscribeDropdownFilter', () => {
    const filterType = FilterType.CheckboxDropdown;
    const filterLabel = 'Label';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const dropdownFilter = new CbDropdownFilter(filterType, filterLabel, filterPropertyPath);
    const getDataFunction = new BehaviorSubject(['2', '1']);
    manager.UpdateAvailableFiltersSubject = new BehaviorSubject('1');
    contentBrowserFacade.isViewCreated$ = new BehaviorSubject(true);
    const spy = spyOn(manager as any, 'disableFieldsForDropdownFilter').and.callFake(() => {});

    const filter = (manager as any).subscribeDropdownFilter(dropdownFilter, getDataFunction);

    expect(filter).toBeDefined();
    expect(filter.filterType).toEqual(filterType);
    expect(filter.label).toEqual(filterLabel);
    expect(filter.data[0].displayName).toEqual('1');
    expect(filter.data[1].displayName).toEqual('2');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('disableFieldsForDropdownFilter-noChange', () => {
    const filter = new DropdownFilter();
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const data = {
      filters: [],
      selectionFilter: filter,
      resetFilters: false,
    };

    spyOn(manager as any, 'getAvailableProperties').and.callFake(() => {});

    (manager as any).disableFieldsForDropdownFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(0);
  });

  it('disableFieldsForDropdownFilter-allItemsAvailable', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: true, id: 'someID2', displayName: 'item2', originalName: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const selectionFilter = filter;
    const data = {
      filters: [],
      selectionFilter: selectionFilter,
      resetFilters: true,
    };

    spyOn(manager as any, 'getAvailableProperties').and.returnValue(['item1', 'item2']);

    (manager as any).disableFieldsForDropdownFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      expect(item.disabled).toBeFalsy();
    });
  });

  it('disableFieldsForDropdownFilter-onlyFilterItemsAvailable', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: true, id: 'someID2', displayName: 'item2', originalName: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const selectionFilter = new DropdownFilter();
    const data = {
      filters: [{ values: ['1', '2'] }],
      selectionFilter: selectionFilter,
      resetFilters: false,
    };
    manager.selectedPropertyFilters.push({
      propertyPath: filterPropertyPath,
      values: ['item1'],
    });

    spyOn(manager as any, 'getAvailableProperties').and.returnValue([]);

    (manager as any).disableFieldsForDropdownFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      if (item.displayName === 'item1') {
        expect(item.disabled).toBeFalsy();
      } else {
        expect(item.disabled).toBeTruthy();
      }
    });
  });

  it('disableFieldsForDropdownFilter-filterAlreadyDisabledItems', () => {
    const filter = new DropdownFilter();
    filter.data = [
      { disabled: true, id: 'someID', displayName: 'item1', originalName: 'item1' },
      { disabled: false, id: 'someID2', displayName: 'item2', originalName: 'item2' },
      { disabled: false, id: 'someID3', displayName: 'item3', originalName: 'item3' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const selectionFilter = new DropdownFilter();
    const data = {
      filters: [],
      selectionFilter: selectionFilter,
      resetFilters: false,
    };

    spyOn(manager as any, 'getAvailableProperties').and.returnValue(['item1', 'item2']);

    (manager as any).disableFieldsForDropdownFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(1);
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
    const filtersParam: { propertyPath: PropertyPath; values: string[] }[] = [
      {
        propertyPath: ComponentPropertyPathConstants.ManufacturerNamePath,
        values: ['manufacturer'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductNamePath,
        values: ['name', 'name3'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductClassPath,
        values: ['class'],
      },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;

    const result = (manager as any).getAvailableProperties(filtersParam, filterPropertyPath);

    expect(result).toEqual(['manufacturer2', 'manufacturer', 'manufacturer3', 'manufacturer']);
  });

  it('createManufacturersFilter', () => {
    const testFilterData = new FilterData();
    (manager as any).filterData = testFilterData;
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllManufacturersForFilters').and.callFake(() => {});

    (manager as any).createManufacturersFilter();

    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createProductSeriesFilter', () => {
    const testFilterProperties: FilterProperties = {
      productType: '',
      componentGroup: '',
      discipline: '',
      manufacturers: [],
      additionalFilters: [],
    };
    const testFilterData = new FilterData();
    (manager as any).filterData = testFilterData;
    (manager as any).filterProperties = testFilterProperties;
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (manager as any).createProductSeriesFilter();

    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createDiametersFilter', () => {
    const testFilterProperties: FilterProperties = {
      productType: '',
      componentGroup: '',
      discipline: '',
      manufacturers: [],
      additionalFilters: [],
    };
    const testFilterData = new FilterData();
    (manager as any).filterData = testFilterData;
    (manager as any).filterProperties = testFilterProperties;
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (manager as any).createDiametersFilter();

    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  [
    { manufacturers: [], createManufacturersFilterCallTimes: 1 },
    { manufacturers: ['manufacturer'], createManufacturersFilterCallTimes: 0 },
  ].forEach((args) => {
    it('createValveFilters', () => {
      const testFilterProperties: FilterProperties = {
        productType: '',
        componentGroup: '',
        discipline: '',
        manufacturers: args.manufacturers,
        additionalFilters: [],
      };
      (manager as any).filterProperties = testFilterProperties;
      spyOn(manager as any, 'createManufacturersFilter').and.callFake(() => {});
      spyOn(manager as any, 'createProductSeriesFilter').and.callFake(() => {});
      spyOn(manager as any, 'createDiametersFilter').and.callFake(() => {});

      (manager as any).createValveFilters();

      expect((manager as any).createManufacturersFilter).toHaveBeenCalledTimes(args.createManufacturersFilterCallTimes);
      expect((manager as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((manager as any).createDiametersFilter).toHaveBeenCalledTimes(1);
    });
  });

  [
    { manufacturers: [], createManufacturersFilterCallTimes: 1 },
    { manufacturers: ['manufacturer'], createManufacturersFilterCallTimes: 0 },
  ].forEach((args) => {
    it('createPumpFilters', () => {
      const testFilterProperties: FilterProperties = {
        productType: '',
        componentGroup: '',
        discipline: '',
        manufacturers: args.manufacturers,
        additionalFilters: [],
      };
      (manager as any).filterProperties = testFilterProperties;
      spyOn(manager as any, 'createManufacturersFilter').and.callFake(() => {});
      spyOn(manager as any, 'createProductSeriesFilter').and.callFake(() => {});
      spyOn(manager as any, 'createDiametersFilter').and.callFake(() => {});

      (manager as any).createPumpFilters();

      expect((manager as any).createManufacturersFilter).toHaveBeenCalledTimes(args.createManufacturersFilterCallTimes);
      expect((manager as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((manager as any).createDiametersFilter).toHaveBeenCalledTimes(1);
    });
  });
});
