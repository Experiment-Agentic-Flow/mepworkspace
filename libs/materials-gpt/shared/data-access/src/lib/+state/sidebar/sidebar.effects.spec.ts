import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject } from 'rxjs';
import { SidebarEffects } from './sidebar.effects';
import * as SidebarActions from './sidebar.actions';
import { Store } from '@ngrx/store';
import { initialState, SIDEBAR_FEATURE_KEY } from './sidebar.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { SidebarFacade } from './sidebar.facade';

describe('Sidebar Effects', () => {
  let actions$: ReplaySubject<{}>;
  let effects: SidebarEffects;
  let store: MockStore;

  beforeEach(() => {
    const sidebarFacadeStub = {};
    actions$ = new ReplaySubject(1);

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SidebarEffects,
        { provide: SidebarFacade, useFactory: () => sidebarFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: SIDEBAR_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(SidebarEffects);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SidebarEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch sidebarEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: SidebarActions.sidebarEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateSidebarState with the restored state', () => {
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

      actions$.next(SidebarActions.sidebarEffectsInit());

      expect(result).toEqual(SidebarActions.updateSidebarState({ restoredState }));
    });
  });
});
