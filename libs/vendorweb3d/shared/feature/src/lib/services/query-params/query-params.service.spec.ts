import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { QueryParamsService } from './query-params.service';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

const FIRST_PARAM = 'value1';
const SECOND_PARAM = 'value2';
const THIRD_PARAM = 'value3';
const MODE = 'someMode';

describe('QueryParamsService', () => {
  let service: QueryParamsService;
  let router: Router;

  beforeEach(() => {
    const routerSpy = {
      navigate: jest.fn(),
      routerState: {
        snapshot: {
          root: {
            queryParams: {
              param1: FIRST_PARAM,
              param2: SECOND_PARAM,
              mode: MODE,
            },
          },
        },
      },
    };

    TestBed.configureTestingModule({
      providers: [QueryParamsService, { provide: Router, useValue: routerSpy }],
    });

    service = TestBed.inject(QueryParamsService);
    router = TestBed.inject(Router);
  });

  it('should remove query params', () => {
    service.removeQueryParams(['param1']);
    expect(router.navigate).toHaveBeenCalledWith([], { queryParams: { param2: SECOND_PARAM, mode: MODE } });
  });

  it('should set filter query', () => {
    service.setFilterQuery('param3', THIRD_PARAM);
    expect(router.navigate).toHaveBeenCalledWith([], {
      queryParams: { mode: 'filter', param3: THIRD_PARAM, showCategories: null, path: null, manufProductLine: null },
      queryParamsHandling: 'merge',
    });
  });

  it('should set tree view mode and remove specified params', () => {
    service.setTreeViewMode(['param1'], '', null);
    expect(router.navigate).toHaveBeenCalledWith([], {
      queryParams: { param2: SECOND_PARAM, mode: SearchViewModes.TreeView, path: '', manufProductLine: null },
    });
  });
});
