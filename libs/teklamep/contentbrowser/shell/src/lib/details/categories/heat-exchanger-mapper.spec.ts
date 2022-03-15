/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AdditionalFilter, ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { HeatExchangerMapper } from './heat-exchanger-mapper';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import * as mocks from '../test.mocks';

describe('HeatExchangerMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: HeatExchangerMapper;

  beforeEach(() => {
    manager = new FilterManager(dataSource, dataService, mocks.mockedFilterProperties, contentBrowserFacade);
    mapper = new HeatExchangerMapper(manager);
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
