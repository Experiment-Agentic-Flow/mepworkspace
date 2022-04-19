/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { AirCurtainMapper } from './air-curtain-mapper';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import { DetailComponentMocks } from '../test.mocks';

describe('AirCurtainMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: AirCurtainMapper;

  beforeEach(() => {
    manager = new FilterManager(
      dataSource,
      dataService,
      DetailComponentMocks.mockedFilterProperties,
      contentBrowserFacade
    );
    mapper = new AirCurtainMapper(manager);
  });

  [{ manufacturers: ['manufacturer'], createManufacturersFilterCallTimes: 0 }].forEach((args) => {
    it('createCategoryFilters', () => {
      const testFilterProperties: FilterProperties = {
        productType: '',
        componentGroup: '',
        discipline: '',
        manufacturers: args.manufacturers,
        additionalFilters: [],
      };
      (manager as any).filterProperties = testFilterProperties;
      spyOn(mapper as any, 'createProductSeriesFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createLengthFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createHeightFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createWidthFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createHeatingCapacitySlider').and.callFake(() => {});
      spyOn(mapper as any, 'createCoolingCapacitySlider').and.callFake(() => {});
      spyOn(manager, 'getAllComponents');

      mapper.createCategoryFilters();

      expect((mapper as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createLengthFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createHeightFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createWidthFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createHeatingCapacitySlider).toHaveBeenCalledTimes(1);
      expect((mapper as any).createCoolingCapacitySlider).toHaveBeenCalledTimes(1);
    });
  });

  it('createLengthFilter', () => {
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
    spyOn(manager as any, 'createDropdownFilter').and.callThrough();
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createLengthFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createHeightFilter', () => {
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
    spyOn(manager as any, 'createDropdownFilter').and.callThrough();
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createHeightFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createWidthFilter', () => {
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
    spyOn(manager as any, 'createDropdownFilter').and.callThrough();
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createWidthFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createHeatingCapacitySlider', () => {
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
    spyOn(manager as any, 'createSliderFilter').and.callThrough();
    spyOn(manager as any, 'subscribeSliderFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createHeatingCapacitySlider();

    expect((manager as any).createSliderFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeSliderFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createCoolingCapacitySlider', () => {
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
    spyOn(manager as any, 'createSliderFilter').and.callThrough();
    spyOn(manager as any, 'subscribeSliderFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createCoolingCapacitySlider();

    expect((manager as any).createSliderFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeSliderFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('getListMap', () => {
    const result = mapper.getListMap();

    expect(result.length).toBeGreaterThan(0);
  });

  it('getDetailsMap', () => {
    const result = mapper.getDetailsMap();

    expect(result.length).toBeGreaterThan(0);
  });
});
