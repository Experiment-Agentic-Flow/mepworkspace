import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dHomePageEffects } from './homepage.effects';
import { Vendorweb3dHomePageFacade } from './homepage.facade';
import { HomePageService } from '../services/homepage.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { categoriesMockData } from '@hcworkspace/vendorweb3d/homepage/model';
import * as HomePageActions from './homepage.actions';
import { Store } from '@ngrx/store';

describe('HomePageEffects', () => {
  let actions$: ReplaySubject<{ pageNum: number; pageSize: number; apiVer: string }>;
  let effects: Vendorweb3dHomePageEffects;
  let homePageService: HomePageService;

  interface HomePageServiceModel {
    getCategories(): Observable<Record<string, unknown>>;
  }

  beforeEach(() => {
    const vendorweb3dHomePageFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const homePageServiceStub: HomePageServiceModel = {
      getCategories() {
        return of({});
      },
    };

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dHomePageEffects,
        { provide: Vendorweb3dHomePageFacade, useFactory: () => vendorweb3dHomePageFacadeStub },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: HomePageService, useFactory: () => homePageServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dHomePageEffects);
    homePageService = TestBed.inject(HomePageService);
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dHomePageEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch homePageEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: HomePageActions.homePageEffectsInit.type });
    });
  });

  describe('loadCategories$', () => {
    it('should load categories and dispatch "loadCategoriesSuccess"', () => {
      jest.spyOn(homePageService, 'getCategories').mockReturnValue(of(categoriesMockData));

      let result = null;
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0',
      };

      effects.loadCategories$.subscribe((action) => (result = action));

      actions$.next(HomePageActions.loadCategories(props));

      expect(homePageService.getCategories).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        HomePageActions.loadCategoriesSuccess({
          categoriesData: categoriesMockData,
        })
      );
    });

    it('should dispatch loadCategoriesFailure action when error is thrown', () => {
      let result = null;
      const error = new Error('error');
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0',
      };

      jest.spyOn(homePageService, 'getCategories').mockReturnValue(throwError(() => error));

      effects.loadCategories$.subscribe((action) => (result = action));

      actions$.next(HomePageActions.loadCategories(props));

      expect(homePageService.getCategories).toHaveBeenCalledTimes(1);
      expect(result).toEqual(HomePageActions.loadCategoriesFailure({ errorMessage: error }));
    });
  });
});
