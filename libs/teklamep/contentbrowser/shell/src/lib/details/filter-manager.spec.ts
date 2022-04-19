/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { ContentDataService, FilterValueType } from '@hcworkspace/teklamep/contentbrowser/util';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { BehaviorSubject } from 'rxjs';
import { DropdownFilter, FilterData, FilterType, SliderFilter } from '@hcworkspace/teklamep/shared/filters';
import { ComponentPropertyPathConstants, ContentService } from '@hcworkspace/teklamep/shared/content-service';
import { FilterManager } from './filter-manager';
import { CbDropdownFilter, CbSliderFilter } from '../models/content-browser-filters';
import { SelectedPropertyFilter } from '../models/selected-property-filter';
import * as mocks from './test.mocks';

describe('FilterManager', () => {
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;

  beforeEach(() => {
    const dataSource: FilterData = new FilterData();
    const dataService: ContentDataService = new ContentDataService(new ContentService(null));
    const filterProperties = {
      ...mocks.mockedFilterProperties,
      additionalFilters: [...mocks.mockedFilterProperties.additionalFilters],
    };
    manager = new FilterManager(dataSource, dataService, filterProperties, contentBrowserFacade);
  });

  using
    .cases(
      [
        new CbDropdownFilter(FilterType.SearchDropdown, 'label', ComponentPropertyPathConstants.ManufacturerNamePath),
        'test',
        ['test'],
        FilterValueType.Standard,
      ],
      [
        new CbSliderFilter('label', ComponentPropertyPathConstants.ManufacturerNamePath),
        ['test1', 'test2'],
        ['test1', 'test2'],
        FilterValueType.Range,
      ]
    )
    .it(
      'updateAvailableFilterData-FirstSelection',
      (selectionfilter, selection, expectedSelection, expectedFilterTypeValue) => {
        spyOn(manager.UpdateAvailableFiltersSubject, 'next').and.callFake(() => {});

        (manager as any).updateAvailableFilterData(selection, selectionfilter);

        expect(manager.selectedPropertyFilters.length).toEqual(1);
        expect(manager.selectedPropertyFilters[0].propertyPath).toEqual(selectionfilter.propertyPath);
        expect(manager.selectedPropertyFilters[0].values).toEqual(expectedSelection);
        expect(manager.selectedPropertyFilters[0].valuesType).toEqual(expectedFilterTypeValue);
        expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledTimes(1);
        expect(manager.UpdateAvailableFiltersSubject.next).toHaveBeenCalledWith({
          filters: [manager.selectedPropertyFilters[0]],
          selectionFilter: selectionfilter,
          resetFilters: false,
        });
      }
    );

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
      manager.selectedPropertyFilters.push({
        propertyPath,
        values: ['someValue'],
        valuesType: FilterValueType.Standard,
      });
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
    manager.selectedPropertyFilters.push({ propertyPath, values: ['someValue'], valuesType: FilterValueType.Standard });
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

  it('getAllComponents', () => {
    contentBrowserFacade.isViewCreated$ = new BehaviorSubject(true);
    const spy = spyOn(manager.dataService, 'getAllComponents').and.callFake(() => {});
    const filterProperties = manager.filterProperties;

    manager.getAllComponents();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(filterProperties);
  });

  it('createDropdownFilter', () => {
    const filterType = FilterType.CheckboxDropdown;
    const filterLabel = 'Label';
    const propertyName = 'someProperty';
    const filterPropertyName = 'someFilterProperty';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const getDataFunction = new BehaviorSubject(['2', '1']);
    const isProductPropertySpy = spyOn(manager as any, 'isProductProperty').and.returnValue(false);
    const subscribeDropwdonFilterSpy = spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});

    manager.createDropdownFilter(
      filterType,
      filterLabel,
      propertyName,
      filterPropertyName,
      filterPropertyPath,
      false,
      false,
      getDataFunction
    );
    const dropdownFilter = (manager as any).filterData.dataSource[0] as CbDropdownFilter;

    expect(dropdownFilter.filterType).toEqual(filterType);
    expect(dropdownFilter.label).toEqual(filterLabel);
    expect(dropdownFilter.propertyPath).toEqual(filterPropertyPath);
    expect(manager.filterProperties.additionalFilters.length).toEqual(3);
    expect(manager.filterProperties.additionalFilters[2].name).toEqual(propertyName);
    expect(manager.filterProperties.additionalFilters[2].stabiFilterProperty).toEqual(filterPropertyName);
    expect(manager.filterProperties.additionalFilters[2].valuesType).toEqual(FilterValueType.Standard);
    expect(isProductPropertySpy).toHaveBeenCalledTimes(1);
    expect(isProductPropertySpy).toHaveBeenCalledWith(filterPropertyPath);
    expect(subscribeDropwdonFilterSpy).toHaveBeenCalledTimes(1);
  });

  it('createDropdownFilter - productProperty', () => {
    const filterType = FilterType.CheckboxDropdown;
    const filterLabel = 'Label';
    const propertyName = 'someProperty';
    const filterPropertyName = 'someFilterProperty';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const getDataFunction = new BehaviorSubject(['2', '1']);
    const isProductPropertySpy = spyOn(manager as any, 'isProductProperty').and.returnValue(true);
    const subscribeDropwdonFilterSpy = spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});

    manager.createDropdownFilter(
      filterType,
      filterLabel,
      propertyName,
      filterPropertyName,
      filterPropertyPath,
      false,
      false,
      getDataFunction
    );
    const dropdownFilter = (manager as any).filterData.dataSource[0] as CbDropdownFilter;

    expect(dropdownFilter.filterType).toEqual(filterType);
    expect(dropdownFilter.label).toEqual(filterLabel);
    expect(dropdownFilter.propertyPath).toEqual(filterPropertyPath);
    expect(manager.filterProperties.additionalFilters.length).toEqual(2);
    expect(isProductPropertySpy).toHaveBeenCalledTimes(1);
    expect(isProductPropertySpy).toHaveBeenCalledWith(filterPropertyPath);
    expect(subscribeDropwdonFilterSpy).toHaveBeenCalledTimes(1);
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

    (manager as any).subscribeDropdownFilter(
      dropdownFilter,
      getDataFunction,
      (array) => array.sort(),
      () => undefined,
      (item) => item
    );

    expect(dropdownFilter.data[0].displayName).toEqual('1');
    expect(dropdownFilter.data[1].displayName).toEqual('2');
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
      valuesType: FilterValueType.Standard,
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

  it('createSliderFilter', () => {
    const filterType = FilterType.Slider;
    const filterLabel = 'Label';
    const propertyName = 'someProperty';
    const filterPropertyName = 'someFilterProperty';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const getDataFunction = new BehaviorSubject(['2', '1']);
    const isProductPropertySpy = spyOn(manager as any, 'isProductProperty').and.returnValue(false);
    const subscribeSliderFilterSpy = spyOn(manager as any, 'subscribeSliderFilter').and.callFake(() => {});

    manager.createSliderFilter(filterLabel, propertyName, filterPropertyName, filterPropertyPath, getDataFunction);
    const dropdownFilter = (manager as any).filterData.dataSource[0] as CbDropdownFilter;

    expect(dropdownFilter.filterType).toEqual(filterType);
    expect(dropdownFilter.label).toEqual(filterLabel);
    expect(dropdownFilter.propertyPath).toEqual(filterPropertyPath);
    expect(manager.filterProperties.additionalFilters.length).toEqual(3);
    expect(manager.filterProperties.additionalFilters[2].name).toEqual(propertyName);
    expect(manager.filterProperties.additionalFilters[2].stabiFilterProperty).toEqual(filterPropertyName);
    expect(manager.filterProperties.additionalFilters[2].valuesType).toEqual(FilterValueType.Range);
    expect(isProductPropertySpy).toHaveBeenCalledTimes(1);
    expect(isProductPropertySpy).toHaveBeenCalledWith(filterPropertyPath);
    expect(subscribeSliderFilterSpy).toHaveBeenCalledTimes(1);
  });

  it('createSliderFilter - productProperty', () => {
    const filterType = FilterType.Slider;
    const filterLabel = 'Label';
    const propertyName = 'someProperty';
    const filterPropertyName = 'someFilterProperty';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const getDataFunction = new BehaviorSubject(['2', '1']);
    const isProductPropertySpy = spyOn(manager as any, 'isProductProperty').and.returnValue(true);
    const subscribeSliderFilterSpy = spyOn(manager as any, 'subscribeSliderFilter').and.callFake(() => {});

    manager.createSliderFilter(filterLabel, propertyName, filterPropertyName, filterPropertyPath, getDataFunction);
    const dropdownFilter = (manager as any).filterData.dataSource[0] as CbDropdownFilter;

    expect(dropdownFilter.filterType).toEqual(filterType);
    expect(dropdownFilter.label).toEqual(filterLabel);
    expect(dropdownFilter.propertyPath).toEqual(filterPropertyPath);
    expect(manager.filterProperties.additionalFilters.length).toEqual(2);
    expect(isProductPropertySpy).toHaveBeenCalledTimes(1);
    expect(isProductPropertySpy).toHaveBeenCalledWith(filterPropertyPath);
    expect(subscribeSliderFilterSpy).toHaveBeenCalledTimes(1);
  });

  it('subscribeSliderFilter', () => {
    const filterLabel = 'Label';
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const sliderFilter = new CbSliderFilter(filterLabel, filterPropertyPath);
    const getDataFunction = new BehaviorSubject(['2', '1']);
    manager.UpdateAvailableFiltersSubject = new BehaviorSubject('1');
    contentBrowserFacade.isViewCreated$ = new BehaviorSubject(true);
    const spy = spyOn(manager as any, 'changeRangeForSliderFilter').and.callFake(() => {});

    (manager as any).subscribeSliderFilter(sliderFilter, getDataFunction, (array) => array.sort());

    expect(sliderFilter.data[0].value).toEqual('1');
    expect(sliderFilter.data[1].value).toEqual('2');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('changeRangeForSliderFilter-noChange', () => {
    const filter = new SliderFilter();
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const data = {
      filters: [],
      selectionFilter: filter,
      resetFilters: false,
    };

    spyOn(manager as any, 'getAvailableProperties').and.callFake(() => {});

    (manager as any).changeRangeForSliderFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(0);
  });

  it('changeRangeForSliderFilter-allItemsAvailable', () => {
    const filter = new SliderFilter();
    filter.data = [
      { disabled: true, id: 'someID', value: 'item1' },
      { disabled: true, id: 'someID2', value: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const data = {
      filters: [],
      selectionFilter: null,
      resetFilters: true,
    };

    spyOn(manager as any, 'getAvailableProperties').and.returnValue(['item1', 'item2']);

    (manager as any).changeRangeForSliderFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      expect(item.disabled).toBeFalsy();
    });
  });

  it('changeRangeForSliderFilter-noResetFilters', () => {
    const filter = new SliderFilter();
    filter.data = [
      { disabled: true, id: 'someID', value: 'item1' },
      { disabled: true, id: 'someID2', value: 'item2' },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;
    const data = {
      filters: [],
      selectionFilter: null,
      resetFilters: false,
    };

    spyOn(manager as any, 'getAvailableProperties').and.returnValue(['item1']);

    (manager as any).changeRangeForSliderFilter(filter, filterPropertyPath, data);

    expect((manager as any).getAvailableProperties).toHaveBeenCalledTimes(1);
    filter.data.forEach((item) => {
      expect(item.disabled).toBeTruthy();
    });
  });

  it('getAvailableProperties', () => {
    ContentDataService.components.items = [
      {
        product: {
          manufacturerName: 'manufacturer2',
          name: 'name',
          class: 'class',
          line: '1',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          name: 'name',
          class: 'class',
          line: '1',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          name: 'name2',
          class: 'class',
          line: '1',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer3',
          name: 'name3',
          class: 'class',
          line: '1',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer',
          name: 'name3',
          class: 'class',
          line: '1',
        },
      },
      {
        product: {
          manufacturerName: 'manufacturer4',
          name: 'name3',
          class: 'class',
          line: '3',
        },
      },
    ];
    const filtersParam: SelectedPropertyFilter[] = [
      {
        propertyPath: ComponentPropertyPathConstants.ManufacturerNamePath,
        valuesType: FilterValueType.Standard,
        values: ['manufacturer'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductNamePath,
        valuesType: FilterValueType.Standard,
        values: ['name', 'name3'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductClassPath,
        valuesType: FilterValueType.Standard,
        values: ['class'],
      },
      {
        propertyPath: ComponentPropertyPathConstants.ProductLinePath,
        valuesType: FilterValueType.Range,
        values: ['1', '2'],
      },
    ];
    const filterPropertyPath = ComponentPropertyPathConstants.ManufacturerNamePath;

    const result = (manager as any).getAvailableProperties(filtersParam, filterPropertyPath);

    expect(result).toEqual(['manufacturer2', 'manufacturer', 'manufacturer3', 'manufacturer']);
  });
});
