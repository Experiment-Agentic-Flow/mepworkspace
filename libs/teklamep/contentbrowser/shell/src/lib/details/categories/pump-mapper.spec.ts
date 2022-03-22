/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ContentDataService,
  FilterProperties,
  dnUnit,
  inchUnit,
  mmUnit,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import { PumpMapper } from './pump-mapper';
import * as mocks from '../test.mocks';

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
    manager = new FilterManager(dataSource, dataService, mocks.mockedFilterProperties, contentBrowserFacade);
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
      spyOn(mapper as any, 'createManufacturersFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createProductSeriesFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createDiametersFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createPressureStageFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createDischargeHeadSlider').and.callFake(() => {});
      spyOn(manager.dataService, 'getAllComponents').and.callFake(() => {});

      mapper.createCategoryFilters();

      expect((mapper as any).createManufacturersFilter).toHaveBeenCalledTimes(args.createManufacturersFilterCallTimes);
      expect((mapper as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createDiametersFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createPressureStageFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createDischargeHeadSlider).toHaveBeenCalledTimes(1);
    });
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
    spyOn(manager as any, 'createDropdownFilter').and.callThrough();
    spyOn(manager as any, 'subscribeDropdownFilter').and.callFake(() => {});
    spyOn((manager as any).dataService, 'getAllPropertyValues').and.callFake(() => {});

    (mapper as any).createDiametersFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  [
    { itemName: '50DN', expectedGroup: dnUnit },
    { itemName: "50''", expectedGroup: inchUnit },
    { itemName: '20', expectedGroup: mmUnit },
  ].forEach((args) => {
    it('getDiameterGroupName', () => {
      const group = (mapper as any).getDiameterGroupName(args.itemName);

      expect(group).toEqual(args.expectedGroup);
    });
  });

  [
    { itemName: '50 DN', expectedDisplayName: '50 DN' },
    { itemName: "50''", expectedDisplayName: '50 in' },
    { itemName: '20', expectedDisplayName: '20 mm' },
  ].forEach((args) => {
    it('getDiameterDisplayName', () => {
      const name = (mapper as any).getDiameterDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
    });
  });

  it('createPressureStageFilter', () => {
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

    (mapper as any).createPressureStageFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  [
    { itemName: '6', expectedDisplayName: 'PN 6' },
    { itemName: '10', expectedDisplayName: 'PN 10' },
    { itemName: '16', expectedDisplayName: 'PN 16' },
  ].forEach((args) => {
    it('getPressureStageDisplayName', () => {
      const name = (mapper as any).getPressureStageDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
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
