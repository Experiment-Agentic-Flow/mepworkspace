import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import {
  MepAuthenticateActionTypes,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiDesignSessionPersistenceEffects } from './fabui-design-session-persistence.effects';
import { FabuiDesignSessionRestoreService } from '../module-services/fabui-design-session-restore.service';

describe('FabuiDesignSessionPersistenceEffects', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiDesignSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiDesignSessionRestoreService>;

  const token = {
    uuid: 'token-1',
    expires: '2099-01-01T00:00:00.000Z',
    accessToken: 'access-token',
    name: 'Test User',
    ownerCode: 'owner',
    profileCode: 'profile',
    profileType: 'type',
  } as unknown as SessionToken;

  beforeEach(() => {
    const sessionRestoreMock: Partial<jest.Mocked<FabuiDesignSessionRestoreService>> = {
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiDesignSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiDesignSessionRestoreService, useValue: sessionRestoreMock },
      ],
    });

    effects = TestBed.inject(FabuiDesignSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiDesignSessionRestoreService) as jest.Mocked<FabuiDesignSessionRestoreService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('persistSessionToken$', () => {
    it('should persist token when SetToken action is dispatched', (done) => {
      const action = {
        type: MepAuthenticateActionTypes.SetToken,
        payload: token,
      } as SetToken;
      actions$ = of(action);

      effects.persistSessionToken$.subscribe(() => {
        expect(sessionRestore.saveSessionToken).toHaveBeenCalledWith(token);
        done();
      });
    });

    it('should ignore unrelated actions', (done) => {
      actions$ = of({ type: '[Test] Unrelated Action' });

      effects.persistSessionToken$.subscribe({
        complete: () => {
          expect(sessionRestore.saveSessionToken).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });

  describe('clearSessionToken$', () => {
    it('should clear token when CLEAR_TOKEN action is dispatched', (done) => {
      const action = { type: MepAuthenticateActionTypes.CLEAR_TOKEN };
      actions$ = of(action);

      effects.clearSessionToken$.subscribe(() => {
        expect(sessionRestore.clearSessionToken).toHaveBeenCalled();
        done();
      });
    });

    it('should ignore unrelated actions', (done) => {
      actions$ = of({ type: '[Test] Unrelated Action' });

      effects.clearSessionToken$.subscribe({
        complete: () => {
          expect(sessionRestore.clearSessionToken).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });
});
