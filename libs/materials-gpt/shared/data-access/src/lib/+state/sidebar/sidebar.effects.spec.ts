import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of } from 'rxjs';
import { SidebarEffects } from './sidebar.effects';
import * as SidebarActions from './sidebar.actions';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SIDEBAR_FEATURE_KEY, initialState } from './sidebar.reducer';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AgenticPlatformSdk } from '@trimble-agentic-external-npm-local/agentic-platform-sdk-ts';
import { environment } from '../../../../../../../../apps/materials-gpt/src/environments/environment';

// Mock Agentic SDK
const mockListThreads = jest.fn();
const mockDeleteThread = jest.fn();
let lastAuthCallback: () => Promise<string>;

jest.mock('@trimble-agentic-external-npm-local/agentic-platform-sdk-ts', () => ({
  createAuthProvider: jest.fn().mockImplementation((getAccessToken) => ({
    getAccessToken,
  })),
  AgenticPlatformSdk: jest.fn().mockImplementation((config) => {
    lastAuthCallback = config.authProvider.getAccessToken;
    return {
      agents: {
        listThreads: mockListThreads,
        deleteThread: mockDeleteThread,
      },
    };
  }),
}));

describe('SidebarEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SidebarEffects;
  let store: MockStore;

  const mockRestoreService = {
    restoreState: jest.fn(),
  };

  const mockMepAuthFacade = {
    sessionToken$: of({ accessToken: 'test-token' }),
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        SidebarEffects,
        provideMockActions(() => actions$),

        { provide: StateRestoreService, useValue: mockRestoreService },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthFacade },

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

  describe('loadThreads$', () => {
    beforeEach(() => {
      mockListThreads.mockReset();
    });

    it('should dispatch loadThreadsSuccess when API returns threads', (done) => {
      const mockResponse = {
        data: {
          items: [
            { id: '1', title: 'Thread 1' },
            { id: '2', title: 'Thread 2' },
          ],
        },
      };

      mockListThreads.mockResolvedValue(mockResponse);

      actions$.next(SidebarActions.loadThreads());

      effects.loadThreads$.subscribe(async (action) => {
        const token = await lastAuthCallback();
        expect(token).toBe('test-token');

        expect(AgenticPlatformSdk).toHaveBeenCalledWith({
          environment: environment.agentChatFeatures.chatEnv,
          authProvider: expect.objectContaining({
            getAccessToken: expect.any(Function),
          }),
        });

        expect(mockListThreads).toHaveBeenCalledTimes(1);

        expect(action).toEqual(
          SidebarActions.loadThreadsSuccess({
            threads: [
              { id: '1', name: 'Thread 1' },
              { id: '2', name: 'Thread 2' },
            ],
          })
        );

        done();
      });
    });

    it('should dispatch loadThreadsFailure when API throws error', (done) => {
      const error = new Error('Failed');
      mockListThreads.mockRejectedValue(error);

      actions$.next(SidebarActions.loadThreads());

      effects.loadThreads$.subscribe((action) => {
        expect(action).toEqual(SidebarActions.loadThreadsFailure({ errorMessage: error }));
        done();
      });
    });
  });

  describe('deleteThread$', () => {
    beforeEach(() => {
      mockDeleteThread.mockReset();
    });

    it('should delete thread and dispatch loadThreads()', (done) => {
      mockDeleteThread.mockResolvedValue(undefined);

      actions$.next(SidebarActions.deleteThread({ id: '123' }));

      effects.deleteThread$.subscribe(async (action) => {
        const token = await lastAuthCallback();
        expect(token).toBe('test-token');
        expect(AgenticPlatformSdk).toHaveBeenCalledWith({
          environment: environment.agentChatFeatures.chatEnv,
          authProvider: expect.objectContaining({
            getAccessToken: expect.any(Function),
          }),
        });

        expect(mockDeleteThread).toHaveBeenCalledWith('123');
        expect(action).toEqual(SidebarActions.loadThreads());
        done();
      });
    });

    it('should dispatch loadThreadsFailure on delete error', (done) => {
      const error = new Error('Delete failed');
      mockDeleteThread.mockRejectedValue(error);

      actions$.next(SidebarActions.deleteThread({ id: '123' }));

      effects.deleteThread$.subscribe((action) => {
        expect(action).toEqual(SidebarActions.loadThreadsFailure({ errorMessage: error }));
        done();
      });
    });
  });
});
