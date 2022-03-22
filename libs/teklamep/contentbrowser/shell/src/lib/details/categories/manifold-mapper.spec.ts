/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ContentDataService,
  FilterProperties,
  dnUnit,
  inchUnit,
  mmUnit
} from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { ManifoldMapper } from './manifold-mapper';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import * as mocks from '../test.mocks';

describe('ManifoldMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: ManifoldMapper;

  beforeEach(() => {
    manager = new FilterManager(dataSource, dataService, mocks.mockedFilterProperties, contentBrowserFacade);
    mapper = new ManifoldMapper(manager);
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
      spyOn(mapper as any, 'createNrOfOutletsFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createMainDiameterFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createOutletDiameterFilter').and.callFake(() => {});
      spyOn(manager.dataService, 'getAllComponents');

      mapper.createCategoryFilters();

      expect((mapper as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createNrOfOutletsFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createMainDiameterFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createOutletDiameterFilter).toHaveBeenCalledTimes(1);
    });
  });

  it('createNrOfOutletsFilter', () => {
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

    (mapper as any).createNrOfOutletsFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  it('createMainDiameterFilter', () => {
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

    (mapper as any).createMainDiameterFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  [
    { itemName: "1''", expectedGroup: inchUnit },
    { itemName: '40 DN', expectedGroup: dnUnit },
    { itemName: '20', expectedGroup: mmUnit },
  ].forEach((args) => {
    it('getMainDiameterGroupName', () => {
      const group = (mapper as any).getMainDiameterGroupName(args.itemName);

      expect(group).toEqual(args.expectedGroup);
    });
  });
  [
    { itemName: "1''", expectedDisplayName: '1 in' },
    { itemName: '40 DN', expectedDisplayName: '40 DN' },
    { itemName: '20', expectedDisplayName: '20 mm' },
  ].forEach((args) => {
    it('getMainDiameterDisplayName', () => {
      const name = (mapper as any).getMainDiameterDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
    });
  });

  it('createOutletDiameterFilter', () => {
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

    (mapper as any).createOutletDiameterFilter();

    expect((manager as any).createDropdownFilter).toHaveBeenCalledTimes(1);
    expect((manager as any).subscribeDropdownFilter).toHaveBeenCalledTimes(1);
    expect(testFilterProperties.additionalFilters.length).toEqual(1);
    expect(testFilterData.dataSource.length).toEqual(1);
  });

  [
    { itemName: "1''", expectedGroup: inchUnit },
    { itemName: '40 DN', expectedGroup: dnUnit },
    { itemName: '20', expectedGroup: mmUnit },
  ].forEach((args) => {
    it('getOutletDiameterDisplayName', () => {
      const name = (mapper as any).getOutletDiameterGroupName(args.itemName);

      expect(name).toEqual(args.expectedGroup);
    });
  });

  [
    { itemName: "1''", expectedDisplayName: '1 in' },
    { itemName: '40 DN', expectedDisplayName: '40 DN' },
    { itemName: '20', expectedDisplayName: '20 mm' },
  ].forEach((args) => {
    it('getOutletDiameterDisplayName', () => {
      const name = (mapper as any).getOutletDiameterDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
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
