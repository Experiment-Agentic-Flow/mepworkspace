import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dSearchEffects } from './search.effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import { SearchService } from '../services/search.service';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import * as SearchActions from './search.actions';
import {
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  PRODUCTS_EMPTY_STATE,
  PRODUCTS_PAGINATED_OBJECT,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTERS_DATA_EMPTY_MOCK, FILTERS_DATA_MOCK, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';

describe('SearchEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dSearchEffects;
  let service: SearchService;

  const mockTreeData: TreeNode[] = [
    {
      folders: [
        {
          folders: [
            {
              folders: [],
              name: 'Stainless Steel',
            },
          ],
          name: 'SS Pressure Transmitter Thrd',
        },
      ],
      name: 'ABB',
    },
  ];

  beforeEach(() => {
    const vendorweb3dSearchFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const serviceStub: SearchService = <any>{
      getTree() {
        return of({});
      },
      getItems() {
        return of([]);
      },
      getFilters() {
        return of([]);
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dSearchEffects,
        { provide: Vendorweb3dSearchFacade, useFactory: () => vendorweb3dSearchFacadeStub },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: SearchService, useFactory: () => serviceStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dSearchEffects);
    service = TestBed.inject(SearchService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dSearchEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch projectsEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: SearchActions.projectsEffectsInit.type });
    });
  });

  describe('loadTreeData$', () => {
    it('should fetch all tree nodes for the user and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(mockTreeData));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: mockTreeData }));
    });

    it('should return 204(NoContent) response and dispatch loadTreeDataSuccess action', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(mockTreeData));

      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: mockTreeData }));
    });

    it('should dispatch loadTreeError action when error is thrown from getTree on the service ', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(throwError('error'));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataFailure({ errorMessage: 'error' }));
    });

    it('should handle empty tree data and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of([]));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: [] }));
    });
  });

  describe('loadProducts$', () => {
    it('should fetch all products for the user and dispatch loadProductsSuccess', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(of(PRODUCTS_PAGINATED_OBJECT));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          mode: SearchLoadTypes.New,
          searchWords: MOCK_SEARCH_KEY,
          pageSize: MOCK_RECORD_COUNT,
          pageNumber: MOCK_START_INDEX,
          filters: [],
        })
      );
      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SearchActions.loadProductsSuccess({
          products: PRODUCTS_PAGINATED_OBJECT,
          mode: SearchLoadTypes.New,
        })
      );
    });

    it('should dispatch loadProductsFailure action when error is thrown from getTree on the service ', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(throwError('error'));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          mode: SearchLoadTypes.New,
          searchWords: MOCK_SEARCH_KEY,
          pageSize: MOCK_RECORD_COUNT,
          pageNumber: MOCK_START_INDEX,
          filters: [],
        })
      );

      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadProductsFailure({ errorMessage: 'error' }));
    });

    it('should handle empty products and dispatch loadProductsSuccess', () => {
      jest.spyOn(service, 'getItems').mockReturnValue(of(PRODUCTS_EMPTY_STATE));
      let result;
      effects.loadProducts$.subscribe((action) => (result = action));

      actions$.next(
        SearchActions.loadProducts({
          mode: SearchLoadTypes.New,
          searchWords: MOCK_SEARCH_KEY,
          pageSize: MOCK_RECORD_COUNT,
          pageNumber: MOCK_START_INDEX,
          filters: [],
        })
      );

      expect(service.getItems).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SearchActions.loadProductsSuccess({
          products: PRODUCTS_EMPTY_STATE,
          mode: SearchLoadTypes.New,
        })
      );
    });
  });

  describe('loadFilters$', () => {
    it('should fetch filters data and dispatch loadFiltersDataSuccess', () => {
      jest.spyOn(service, 'getFilters').mockReturnValue(of(FILTERS_DATA_MOCK));
      let result;
      effects.loadFilters$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadFiltersData());
      expect(service.getFilters).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        SearchActions.loadFiltersDataSuccess({
          filters: FILTERS_DATA_MOCK,
        })
      );
    });

    it('should dispatch loadFiltersDataFailure action when error is thrown from getFilters on the service ', () => {
      jest.spyOn(service, 'getFilters').mockReturnValue(throwError('error'));
      let result;
      effects.loadFilters$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadFiltersData());

      expect(service.getFilters).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadFiltersDataFailure({ errorMessage: 'error' }));
    });

    it('should handle empty filters and dispatch loadFiltersDataSuccess', () => {
      jest.spyOn(service, 'getFilters').mockReturnValue(of(FILTERS_DATA_EMPTY_MOCK));
      let result;
      effects.loadFilters$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadFiltersData());

      expect(service.getFilters).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadFiltersDataSuccess({ filters: FILTERS_DATA_EMPTY_MOCK }));
    });
  });
});
