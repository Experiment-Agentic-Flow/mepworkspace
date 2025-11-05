import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject } from 'rxjs';
import { MaterialsGptHomePageEffects } from './home-page.effects';
import { MaterialsGptHomePageFacade } from './home-page.facade';
import { Store } from '@ngrx/store';
import * as HomePageActions from './home-page.actions';
import { initialState, HOME_PAGE_FEATURE_KEY } from './home-page.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

describe('MaterialsGptHomePageEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: MaterialsGptHomePageEffects;
  let store: MockStore;

  beforeEach(() => {
    const materialsGptHomePageFacadeStub = {};
    const storeStub = {
      select() {},
    };

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        MaterialsGptHomePageEffects,
        { provide: MaterialsGptHomePageFacade, useFactory: () => materialsGptHomePageFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: HOME_PAGE_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(MaterialsGptHomePageEffects);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(MaterialsGptHomePageEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch updateHomePageState action on initialization', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result).toEqual({ type: HomePageActions.homePageEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateHomePageState with the restored state', () => {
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

      actions$.next(HomePageActions.homePageEffectsInit());

      expect(result).toEqual(HomePageActions.updateHomePageState({ restoredState }));
    });
  });
});
