import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dSearchEffects } from './search.effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import { SearchService } from '../services/search.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import * as SearchActions from './search.actions';
import {
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  MOCK_DOWNLOAD_FILES,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  PRODUCTS_EMPTY_STATE,
  PRODUCTS_PAGINATED_OBJECT,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  FILTERS_DATA_EMPTY_MOCK,
  FILTERS_DATA_MOCK,
  SearchLoadTypes,
  MOCK_TREE_DATA_RESPONSE,
} from '@hcworkspace/vendorweb3d/search/model';

describe('SearchEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: Vendorweb3dSearchEffects;
  let service: SearchService;

  beforeEach(() => {
    const mockSearchFacade = {
      clearDownloadsHistory: jest.fn(),
    };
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
      getDownloadHistory() {
        return of([]);
      },
      downloadFiles() {
        return of([]);
      },
      downloadCSV() {
        return of('')
      }
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dSearchEffects,
        { provide: Vendorweb3dSearchFacade, useFactory: () => mockSearchFacade },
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
      jest.spyOn(service, 'getTree').mockReturnValue(of(MOCK_TREE_DATA_RESPONSE));
      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: MOCK_TREE_DATA_RESPONSE }));
    });

    it('should return 204(NoContent) response and dispatch loadTreeDataSuccess action', () => {
      jest.spyOn(service, 'getTree').mockReturnValue(of(MOCK_TREE_DATA_RESPONSE));

      let result;
      effects.loadTreeData$.subscribe((action) => (result = action));

      actions$.next(SearchActions.loadTreeData());

      expect(service.getTree).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.loadTreeDataSuccess({ nodes: MOCK_TREE_DATA_RESPONSE }));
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

  //   it('should fetch all download history for the user and dispatch loadDownloadHistorySuccess', () => {
  //     jest.spyOn(service, 'getDownloadHistory').mockReturnValue(of(DOWNLOAD_HISTORY_PAGINATED_OBJECT));
  //     let result;
  //     effects.loadDownloadHistory$.subscribe((action) => (result = action));

  //     actions$.next(SearchActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX }));

  //     expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
  //     expect(result).toEqual(
  //       SearchActions.loadDownloadHistorySuccess({ downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT })
  //     );
  //   });

  //   it('should return 204(NoContent) response and dispatch loadDownloadHistorySuccess action', () => {
  //     jest.spyOn(service, 'getDownloadHistory').mockReturnValue(of(DOWNLOAD_HISTORY_PAGINATED_OBJECT));

  //     let result;
  //     effects.loadDownloadHistory$.subscribe((action) => (result = action));

  //     actions$.next(SearchActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX }));

  //     expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
  //     expect(result).toEqual(
  //       SearchActions.loadDownloadHistorySuccess({ downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT })
  //     );
  //   });

  //   it('should dispatch loadDownloadHistoryError action when error is thrown from getDownloadHistory on the service ', () => {
  //     jest.spyOn(service, 'getDownloadHistory').mockReturnValue(throwError('error'));
  //     let result;
  //     effects.loadDownloadHistory$.subscribe((action) => (result = action));

  //     actions$.next(SearchActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX }));

  //     expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
  //     expect(result).toEqual(SearchActions.loadDownloadHistoryFailure({ errorMessage: 'error' }));
  //   });

  //   it('should handle empty download history and dispatch loadDownloadHistorySuccess', () => {
  //     jest.spyOn(service, 'getDownloadHistory').mockReturnValue(of(DOWNLOAD_HISTORY_EMPTY_STATE));
  //     let result;
  //     effects.loadDownloadHistory$.subscribe((action) => (result = action));

  //     actions$.next(SearchActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX }));

  //     expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
  //     expect(result).toEqual(
  //       SearchActions.loadDownloadHistorySuccess({ downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE })
  //     );
  //   });
  // });

  describe('loadDownloadHistory$', () => {
    it('should dispatch loadDownloadHistorySuccess on successful download history load', () => {
      jest.spyOn(service, 'getDownloadHistory').mockReturnValue(of(DOWNLOAD_HISTORY_PAGINATED_OBJECT));

      effects.loadDownloadHistory$.subscribe((action) => {
        expect(action).toEqual(
          SearchActions.loadDownloadHistorySuccess({
            downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
          })
        );
        expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
      });

      actions$.next(SearchActions.loadDownloadHistory({ pageSize: 10, pageNumber: 1 }));
    });

    it('should dispatch loadDownloadHistoryFailure on error', () => {
      const errorMessage = 'Error loading download history';
      jest.spyOn(service, 'getDownloadHistory').mockReturnValue(throwError(errorMessage));

      effects.loadDownloadHistory$.subscribe((action) => {
        expect(action).toEqual(SearchActions.loadDownloadHistoryFailure({ errorMessage }));
        expect(service.getDownloadHistory).toHaveBeenCalledTimes(1);
      });

      actions$.next(SearchActions.loadDownloadHistory({ pageSize: 10, pageNumber: 1 }));
    });
  });

  describe('downloadFilesSuccess$', () => {
    it('should fetch all download files for the user and dispatch downloadFilesSuccess', () => {
      jest.spyOn(service, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(SearchActions.downloadFiles({ params }));

      expect(service.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });

    it('should return 204(NoContent) response and dispatch downloadFilesSuccess action', () => {
      jest.spyOn(service, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(SearchActions.downloadFiles({ params }));

      expect(service.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });
  });

  describe('downloadCSVSuccess$', () => {
    it('should fetch csv for the user and dispatch downloadCSVSuccess', () => {
      jest.spyOn(service, 'downloadCSV').mockReturnValue(of(''));
      let result;
      effects.downloadCSV$.subscribe((action) => (result = action));

      actions$.next(SearchActions.downloadCSV());

      expect(service.downloadCSV).toHaveBeenCalledTimes(1);
      expect(result).toEqual(SearchActions.downloadCSVSuccess({ text: '' }));
    });

    it('should dispatch downloadCSVFailure on error', () => {
      const errorMessage = 'Error loading download csv';
      jest.spyOn(service, 'downloadCSV').mockReturnValue(throwError(errorMessage));

      effects.downloadCSV$.subscribe((action) => {
        expect(action).toEqual(SearchActions.downloadCSVFailure({ errorMessage }));
        expect(service.downloadCSV).toHaveBeenCalledTimes(1);
      });

      actions$.next(SearchActions.downloadCSV());
    });
  });
});
