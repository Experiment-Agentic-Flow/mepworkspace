import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import {
  MepAuthenticateActionTypes,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiSessionPersistenceEffects } from './fabui-session-persistence.effects';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';

describe('FabuiSessionPersistenceEffects', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiSessionRestoreService>;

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
    const sessionRestoreMock: Partial<jest.Mocked<FabuiSessionRestoreService>> = {
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
      ],
    });

    effects = TestBed.inject(FabuiSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiSessionRestoreService) as jest.Mocked<FabuiSessionRestoreService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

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

    effects.persistSessionToken$.subscribe({
      complete: () => {
        expect(sessionRestore.saveSessionToken).not.toHaveBeenCalled();
        done();
      },
    });
  });
});
