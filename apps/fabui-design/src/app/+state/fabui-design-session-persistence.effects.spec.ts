import { TestBed } from '@angular/core/testing';
import { ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable, of } from 'rxjs';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiDesignSessionPersistenceEffects } from './fabui-design-session-persistence.effects';
import {
  FabuiDesignSessionRestoreService,
  RestoredSessionValidationStatus,
} from '../module-services/fabui-design-session-restore.service';

describe('FabuiDesignSessionPersistenceEffects', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiDesignSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiDesignSessionRestoreService>;
  let sessionToken$: BehaviorSubject<SessionToken | null>;
  let sessionValidationStatus$: BehaviorSubject<RestoredSessionValidationStatus>;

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
    sessionToken$ = new BehaviorSubject<SessionToken | null>(null);
    sessionValidationStatus$ = new BehaviorSubject<RestoredSessionValidationStatus>('not-required');

    const sessionRestoreMock: Partial<jest.Mocked<FabuiDesignSessionRestoreService>> = {
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
      markRestoredSessionValidationValid: jest.fn(),
      markRestoredSessionValidationInvalid: jest.fn(),
      restoredSessionValidationStatus$: sessionValidationStatus$.asObservable(),
    };

    const authFacadeMock: Partial<MepAuthenticateFacade> = {
      sessionToken$: sessionToken$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiDesignSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiDesignSessionRestoreService, useValue: sessionRestoreMock },
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
      ],
    });

    effects = TestBed.inject(FabuiDesignSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiDesignSessionRestoreService) as jest.Mocked<FabuiDesignSessionRestoreService>;
    Object.defineProperty(window, 'opener', {
      value: null,
      configurable: true,
      writable: true,
    });
    window.history.pushState({}, '', '/home');
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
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

  it('should ignore unrelated actions for persistSessionToken$', (done) => {
    actions$ = of({ type: '[Test] Unrelated Action' });

    effects.persistSessionToken$.subscribe({
      complete: () => {
        expect(sessionRestore.saveSessionToken).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('should ignore unrelated actions for clearSessionToken$', (done) => {
    actions$ = of({ type: '[Test] Unrelated Action' });

    effects.clearSessionToken$.subscribe({
      complete: () => {
        expect(sessionRestore.clearSessionToken).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('should dispatch GetSession on ROOT_EFFECTS_INIT when a token exists', (done) => {
    sessionToken$.next(token);
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.validateRestoredSessionOnStartup$.subscribe((result) => {
      expect(result).toEqual(new GetSession());
      done();
    });
  });

  it('should not dispatch GetSession on ROOT_EFFECTS_INIT when no token exists', (done) => {
    sessionToken$.next(null);
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.validateRestoredSessionOnStartup$.subscribe({
      next: () => {
        throw new Error('Expected no action to be emitted');
      },
      complete: () => done(),
    });
  });

  it('should not dispatch GetSession on ROOT_EFFECTS_INIT when validation is not pending', (done) => {
    sessionToken$.next(token);
    sessionValidationStatus$.next('valid');
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.validateRestoredSessionOnStartup$.subscribe({
      next: () => {
        throw new Error('Expected no action to be emitted');
      },
      complete: () => done(),
    });
  });

  it('should not dispatch GetSession on ROOT_EFFECTS_INIT in detached popup window', (done) => {
    sessionToken$.next(token);
    sessionValidationStatus$.next('pending');
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });
    window.history.pushState({}, '', '/bom-detached');
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.validateRestoredSessionOnStartup$.subscribe({
      next: () => {
        throw new Error('Expected no action to be emitted in detached popup');
      },
      complete: () => done(),
    });
  });

  it('should mark restored validation as valid on ROOT_EFFECTS_INIT in detached popup window', (done) => {
    sessionToken$.next(token);
    sessionValidationStatus$.next('pending');
    Object.defineProperty(window, 'opener', {
      value: {} as Window,
      configurable: true,
      writable: true,
    });
    window.history.pushState({}, '', '/bom-detached');
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.skipDetachedPopupValidation$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationValid).toHaveBeenCalled();
      done();
    });
  });

  it('should mark restored validation as valid on SessionAcquired', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.SessionAcquired });

    effects.completeRestoredSessionValidation$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationValid).toHaveBeenCalled();
      expect(sessionRestore.markRestoredSessionValidationInvalid).not.toHaveBeenCalled();
      done();
    });
  });

  it('should mark restored validation as invalid on GetSessionError', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    effects.completeRestoredSessionValidation$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationInvalid).toHaveBeenCalled();
      expect(sessionRestore.markRestoredSessionValidationValid).not.toHaveBeenCalled();
      done();
    });
  });
});
