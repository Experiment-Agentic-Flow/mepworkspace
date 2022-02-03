/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AdditionalFilter, ContentDataService, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { FilterData } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ContentBrowserFacade } from '../../+state/content-browser.facade';
import { ExpansionTankMapper } from './expansion-tank-mapper';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';

describe('ExpansionTankMapper', () => {
  const dataSource: FilterData = new FilterData();
  const dataService: ContentDataService = new ContentDataService(new ContentService(null));
  const contentBrowserFacade: ContentBrowserFacade = new ContentBrowserFacade(
    { select: () => {} } as any,
    { select: () => {} } as any,
    { select: () => {} } as any
  );
  let manager: FilterManager;
  let mapper: ExpansionTankMapper;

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
    mapper = new ExpansionTankMapper(manager);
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
