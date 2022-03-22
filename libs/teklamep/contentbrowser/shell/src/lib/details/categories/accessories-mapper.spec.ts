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
import { AccessoriesMapper } from './accessories-mapper';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import * as mocks from '../test.mocks';

describe('RadiatorMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: AccessoriesMapper;

  beforeEach(() => {
    manager = new FilterManager(dataSource, dataService, mocks.mockedFilterProperties, contentBrowserFacade);
    mapper = new AccessoriesMapper(manager);
  });

  [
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
      spyOn(mapper as any, 'createProductSeriesFilter').and.callFake(() => {});
      spyOn(mapper as any, 'createDiametersFilter').and.callFake(() => {});
      spyOn(manager.dataService, 'getAllComponents');

      mapper.createCategoryFilters();

      expect((mapper as any).createProductSeriesFilter).toHaveBeenCalledTimes(1);
      expect((mapper as any).createDiametersFilter).toHaveBeenCalledTimes(1);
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
    { itemName: "3/8''", expectedDisplayName: '3/8 in' },
    { itemName: '20', expectedDisplayName: '20 mm' },
  ].forEach((args) => {
    it('getDiameterDisplayName', () => {
      const name = (mapper as any).getDiameterDisplayName(args.itemName);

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
