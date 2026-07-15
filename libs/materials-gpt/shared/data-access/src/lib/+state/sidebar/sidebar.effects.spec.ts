import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { SidebarEffects } from './sidebar.effects';
import * as SidebarActions from './sidebar.actions';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SIDEBAR_FEATURE_KEY, initialState } from './sidebar.reducer';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';

describe('SidebarEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SidebarEffects;
  let store: MockStore;

  const mockRestoreService = {
    restoreState: jest.fn(),
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        SidebarEffects,
        provideMockActions(() => actions$),

        { provide: StateRestoreService, useValue: mockRestoreService },

        provideMockStore({
          initialState: {
            sidebar: initialState,
          },
          selectors: [
            {
              selector: SIDEBAR_FEATURE_KEY,
              value: initialState,
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(SidebarEffects);
    store = TestBed.inject(MockStore);
  });

  it('should dispatch sidebarEffectsInit', () => {
    const result = effects.ngrxOnInitEffects();
    expect(result).toEqual({ type: SidebarActions.sidebarEffectsInit.type });
  });

  describe('initEffect$', () => {
    it('should dispatch updateSidebarState with restored state', (done) => {
      const restored = { ...initialState, someChange: true };

      mockRestoreService.restoreState.mockReturnValue(restored);

      actions$.next(SidebarActions.sidebarEffectsInit());

      effects.initEffect$.subscribe((action) => {
        expect(action).toEqual(SidebarActions.updateSidebarState({ restoredState: restored }));
        done();
      });
    });
  });
});
