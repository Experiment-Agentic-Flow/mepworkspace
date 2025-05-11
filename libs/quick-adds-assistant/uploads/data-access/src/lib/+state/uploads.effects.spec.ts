import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject } from 'rxjs';
import { QuickAddsAssistantUploadsEffects } from './uploads.effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { initialState, UPLOADS_FEATURE_KEY } from './uploads.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

describe('HomePageEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: QuickAddsAssistantUploadsEffects;
  let store: MockStore;

  beforeEach(() => {
    const quickAddsAssistantUploadsFacadeStub = {};
    const storeStub = {
      select() {},
    };

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        QuickAddsAssistantUploadsEffects,
        { provide: QuickAddsAssistantUploadsFacade, useFactory: () => quickAddsAssistantUploadsFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: UPLOADS_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch updateUploadsState action on initialization', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result).toEqual({ type: UploadsActions.uploadsEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateProjectsState with the restored state', () => {
      const currentState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      const restoredState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);

      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initEffect$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.uploadsEffectsInit());

      expect(result).toEqual(UploadsActions.updateUploadsState({ restoredState }));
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
            materials: [],
            installTypes: [],
            productTypes: [],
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
            materials: [],
            installTypes: [],
            productTypes: [],
          },
        })
      );
    });
  });
});
