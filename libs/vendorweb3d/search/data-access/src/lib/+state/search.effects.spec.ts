import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dSearchEffects } from './search.effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import { SearchService } from '../services/search.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as SearchActions from './search.actions';
import {
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductDetails,
  PRODUCTS_EMPTY_STATE,
  PRODUCTS_PAGINATED_OBJECT,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  SearchLoadTypes,
  MOCK_TREE_DATA_RESPONSE,
  PaginatedProduct,
  Filters,
  TreeNode,
} from '@hcworkspace/vendorweb3d/search/model';
import { Store } from '@ngrx/store';
import { initialState } from './search.reducer';

interface SearchServiceModel {
  getTree(): Observable<TreeNode[]>;
  getItems(): Observable<PaginatedProduct>;
  getFilters(): Observable<Filters[]>;
}

describe('SearchEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: Vendorweb3dSearchEffects;
  let service: SearchService;
  let storeStub: { select: jest.Mock };

  beforeEach(() => {
    const mockSearchFacade = {};
    actions$ = new ReplaySubject(1);

   const serviceStub: SearchServiceModel = {
      getTree: jest.fn(),
      getItems: jest.fn(),
      getFilters: jest.fn(),
    };

    storeStub = {
      select: jest.fn(),
    };
    storeStub.select.mockReturnValue(of({}));

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dSearchEffects,
        { provide: Vendorweb3dSearchFacade, useFactory: () => mockSearchFacade },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: SearchService, useFactory: () => serviceStub },
        { provide: Store, useValue: storeStub },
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
    it('should dispatch searchEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: SearchActions.searchEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateProjectsState with the restored state', () => {
      const currentState = {
        ...initialState
      };

      const restoredState = {
        ...initialState
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);

      jest.spyOn(storeStub, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initEffect$.subscribe((action) => (result = action));

      actions$.next(SearchActions.searchEffectsInit());

      expect(result).toEqual(SearchActions.updateSearchState({ restoredState }));
    });
  });

  describe('loadTreeData$', () => {
    it('should fetch all tree nodes for the user and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(MOCK_TREE_DATA_RESPONSE));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData({ isBasicTreeStructure : false }));

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: MOCK_TREE_DATA_RESPONSE }));
    });

    it('should return 204(NoContent) response and dispatch loadTreeDataSuccess action', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(MOCK_TREE_DATA_RESPONSE));

      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData({ isBasicTreeStructure : false }));

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: MOCK_TREE_DATA_RESPONSE }));
    });

    it('should dispatch loadTreeError action when error is thrown from getTree on the service ', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(throwError('error'));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData({ isBasicTreeStructure : false }));

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataFailure({ errorMessage: 'error' }));
    });

    it('should handle empty tree data and dispatch loadTreeDataSuccess', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of([]));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData({ isBasicTreeStructure : false }));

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
          filters: {
            categories: [],
            manufacturers: [],
            alternateManufacturers: [],
            brands: [],
            materials: [],
            installTypes: [],
            productTypes: [],
            materialSchedule: [],
            pressureClass: [],
          },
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
          filters: {
            categories: [],
            manufacturers: [],
            alternateManufacturers: [],
            brands: [],
            materials: [],
            installTypes: [],
            productTypes: [],
            materialSchedule: [],
            pressureClass: [],
          },
        })
      );
    });
  });

  describe('loadProductSuggestions$', () => {
    it('should fetch product suggestions and dispatch loadProductSuggestionsSuccess', () => {
      const mockSuggestions: ProductDetails[] = [
        { id: 1, description: 'Desc1' } as ProductDetails,
        { id: 2, description: 'Desc2' } as ProductDetails,
      ];
      const mockResponse = { items: mockSuggestions };
      (service.getItems as jest.Mock).mockReturnValue(of(mockResponse));
      let result;
      effects.loadProductSuggestions$.subscribe(action => (result = action));
      actions$.next(SearchActions.loadProductSuggestions({ searchWords: 'test', filters: [] }));

      expect(service.getItems).toHaveBeenCalledWith('test', 10, 1, []);
      expect(result).toEqual(
        SearchActions.loadProductSuggestionsSuccess({ suggestions: mockSuggestions })
      );
    });

    it('should dispatch loadProductSuggestionsSuccess with empty array if items is empty', () => {
      const mockResponse = { items: [] };
      (service.getItems as jest.Mock).mockReturnValue(of(mockResponse));
      let result: any;
      effects.loadProductSuggestions$.subscribe(action => (result = action));
      actions$.next(SearchActions.loadProductSuggestions({ searchWords: 'test', filters: [] }));

      expect(service.getItems).toHaveBeenCalledWith('test', 10, 1, []);
      expect(result).toEqual(
        SearchActions.loadProductSuggestionsSuccess({ suggestions: [] })
      );
    });

    it('should dispatch loadProductSuggestionsSuccess with empty array if items is undefined', () => {
      const mockResponse = {};
      (service.getItems as jest.Mock).mockReturnValue(of(mockResponse));
      let result: any;
      effects.loadProductSuggestions$.subscribe(action => (result = action));
      actions$.next(SearchActions.loadProductSuggestions({ searchWords: 'test', filters: [] }));

      expect(service.getItems).toHaveBeenCalledWith('test', 10, 1, []);
      expect(result).toEqual(
        SearchActions.loadProductSuggestionsSuccess({ suggestions: [] })
      );
    });

    it('should dispatch loadProductSuggestionsFailure if service throws', () => {
      (service.getItems as jest.Mock).mockReturnValue(throwError(() => 'error'));
      let result: any;
      effects.loadProductSuggestions$.subscribe(action => (result = action));
      actions$.next(SearchActions.loadProductSuggestions({ searchWords: 'test', filters: [] }));

      expect(service.getItems).toHaveBeenCalledWith('test', 10, 1, []);
      expect(result).toEqual(
        SearchActions.loadProductSuggestionsFailure({ errorMessage: 'error' })
      );
    });
  });
});
