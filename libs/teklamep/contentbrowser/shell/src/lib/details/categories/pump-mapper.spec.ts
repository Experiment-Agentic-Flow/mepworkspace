/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import { PumpMapper } from './pump-mapper';
import { DetailComponentMocks } from '../test.mocks';

describe('PumpMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: PumpMapper;

  beforeEach(() => {
    manager = new FilterManager(
      dataSource,
      dataService,
      DetailComponentMocks.mockedFilterProperties,
      contentBrowserFacade
    );
    mapper = new PumpMapper(manager);
  });

  [
    { manufacturers: [], createManufacturersFilterCallTimes: 1 },
    { manufacturers: ['manufacturer'], createManufacturersFilterCallTimes: 0 },
  ].forEach((args) => {
    it('createCategoryFilters', () => {
      const testFilterProperties: FilterProperties = {
        productType: '',
        componentGroup: '',
        discipline: '',
        manufacturers: args.manufacturers,
        additionalFilters: [],
      };
      (manager as any).filterProperties = testFilterProperties;
      spyOn(mapper as any, 'createManufacturersFilter').and.callThrough();
      spyOn(mapper as any, 'createProductSeriesFilter').and.callThrough();
      spyOn(mapper as any, 'createDischargeHeadSlider').and.callFake(() => {});
      spyOn(manager, 'createDropdownFilter').and.callFake(() => {});
      spyOn(manager, 'getAllComponents').and.callFake(() => {});

      mapper.createCategoryFilters();

      expect((mapper as any).createManufacturersFilter).toHaveBeenCalledTimes(args.createManufacturersFilterCallTimes);
      expect((mapper as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createDischargeHeadSlider).toHaveBeenCalledTimes(1);
      expect(manager.createDropdownFilter).toHaveBeenCalledTimes(3 + args.createManufacturersFilterCallTimes);
    });
  });

  [
    {
      testFilterProperties: {
        productType: '',
        componentGroup: '',
        discipline: '',
        manufacturers: [],
        additionalFilters: [],
      },
    },
    {
      testFilterProperties: {
        productType: 'Centrifugal pump',
        componentGroup: '',
        discipline: '',
        manufacturers: [],
        additionalFilters: [],
      },
    },
  ].forEach((args) => {
    it('createDischargeHeadSlider', () => {
      const testFilterData = new FilterData();
      (manager as any).filterData = testFilterData;
      (manager as any).filterProperties = args.testFilterProperties;
      spyOn(manager as any, 'createSliderFilter').and.callThrough();
      spyOn(manager as any, 'subscribeSliderFilter').and.callFake(() => {});
      spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

      (mapper as any).createDischargeHeadSlider();

      expect((manager as any).createSliderFilter).toHaveBeenCalledTimes(1);
      expect((manager as any).subscribeSliderFilter).toHaveBeenCalledTimes(1);
      expect(args.testFilterProperties.additionalFilters.length).toEqual(1);
      expect(testFilterData.dataSource.length).toEqual(1);
    });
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
