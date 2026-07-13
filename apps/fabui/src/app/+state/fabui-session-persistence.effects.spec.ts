import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { WebStorageIdentityService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import {
  ClearToken,
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { skip } from 'rxjs/operators';
import {
  FabuiSessionRestoreService,
  RestoredSessionValidationStatus,
} from '../module-services/fabui-session-restore.service';
import { FabuiSessionPersistenceEffects } from './fabui-session-persistence.effects';

describe('FabuiSessionPersistenceEffects', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiSessionRestoreService>;
  let sessionToken$: BehaviorSubject<SessionToken | null>;
  let sessionValidationStatus$: BehaviorSubject<RestoredSessionValidationStatus>;
  let customer$: BehaviorSubject<Customer | null>;
  let webStorageIdentity: WebStorageIdentityService;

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
    customer$ = new BehaviorSubject<Customer | null>(null);
    webStorageIdentity = new WebStorageIdentityService();

    const sessionRestoreMock: Partial<jest.Mocked<FabuiSessionRestoreService>> = {
      restoreSessionToken: jest.fn(),
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
      markRestoredSessionValidationValid: jest.fn(),
      markRestoredSessionValidationInvalid: jest.fn(),
      cancelPendingOrInvalidRestoreValidation: jest.fn(),
      restoredSessionValidationStatus$: sessionValidationStatus$.asObservable(),
    };

    const authFacadeMock: Partial<MepAuthenticateFacade> = {
      sessionToken$: sessionToken$.asObservable(),
    };

    const customerFacadeMock: Partial<CustomerFacade> = {
      customer$: customer$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: WebStorageIdentityService, useValue: webStorageIdentity },
        { provide: CustomerFacade, useValue: customerFacadeMock },
        { provide: Router, useValue: { url: '/' } },
      ],
    });

    effects = TestBed.inject(FabuiSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiSessionRestoreService) as jest.Mocked<FabuiSessionRestoreService>;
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

  it('should dispatch GetSession on ROOT_EFFECTS_INIT when a token exists', (done) => {
    sessionRestore.restoreSessionToken.mockReturnValue(token);
    actions$ = of({ type: ROOT_EFFECTS_INIT });

    effects.restoreSessionTokenOnStartup$.subscribe((result) => {
      expect(result).toEqual(new SetToken(token));
      expect(sessionRestore.restoreSessionToken).toHaveBeenCalled();
      done();
    });
  });

  it('should dispatch GetSession when a restored token is set and validation is pending', (done) => {
    sessionToken$.next(token);
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: token } as SetToken);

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
    window.history.pushState({}, '', '/detached-bom');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: token } as SetToken);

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
    window.history.pushState({}, '', '/detached-bom');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: token } as SetToken);

    effects.skipDetachedPopupValidation$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationValid).toHaveBeenCalled();
      done();
    });
  });

  it('should mark restored validation as valid on SessionAcquired', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.SessionAcquired });

    effects.completeRestoredSessionValidation$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationValid).toHaveBeenCalled();
      done();
    });
  });

  it('should mark restored validation as invalid and clear token on GetSessionError', (done) => {
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    effects.clearInvalidRestoredSession$.subscribe((result) => {
      expect(sessionRestore.markRestoredSessionValidationInvalid).toHaveBeenCalled();
      expect(result).toEqual(new ClearToken());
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

  it('should set userId on webStorageIdentity when sessionToken emits', (done) => {
    effects.syncWebStorageIdentity$.pipe(skip(1)).subscribe(() => {
      expect(webStorageIdentity.userId()).toBe('token-1');
      done();
    });
    sessionToken$.next(token);
  });

  it('should clear userId on webStorageIdentity when sessionToken emits null', (done) => {
    effects.syncWebStorageIdentity$.pipe(skip(2)).subscribe(() => {
      expect(webStorageIdentity.userId()).toBeNull();
      done();
    });
    sessionToken$.next(token);
    sessionToken$.next(null);
  });

  it('should set tenantId on webStorageIdentity when customer emits', (done) => {
    const customer = { accountId: 'tenant-abc' } as Customer;

    effects.syncWebStorageIdentity$.pipe(skip(1)).subscribe(() => {
      expect(webStorageIdentity.tenantId()).toBe('tenant-abc');
      done();
    });
    customer$.next(customer);
  });

  it('should clear tenantId on webStorageIdentity when customer emits null', (done) => {
    effects.syncWebStorageIdentity$.pipe(skip(2)).subscribe(() => {
      expect(webStorageIdentity.tenantId()).toBeNull();
      done();
    });
    customer$.next({ accountId: 'tenant-abc' } as Customer);
    customer$.next(null);
  });
});

describe('resetValidationOnFreshLoginToken$', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiSessionRestoreService>;
  let sessionToken$: BehaviorSubject<SessionToken | null>;
  let sessionValidationStatus$: BehaviorSubject<RestoredSessionValidationStatus>;
  let customer$: BehaviorSubject<Customer | null>;

  const restoredToken = {
    uuid: 'token-old',
    expires: '2099-01-01T00:00:00.000Z',
    accessToken: 'old-access-token',
    name: 'Old User',
    ownerCode: 'owner',
    profileCode: 'profile',
    profileType: 'type',
  } as unknown as SessionToken;

  const freshToken = {
    uuid: 'token-new',
    expires: '2099-01-01T00:00:00.000Z',
    accessToken: 'new-access-token',
    name: 'New User',
    ownerCode: 'owner',
    profileCode: 'profile',
    profileType: 'type',
  } as unknown as SessionToken;

  beforeEach(() => {
    sessionToken$ = new BehaviorSubject<SessionToken | null>(null);
    sessionValidationStatus$ = new BehaviorSubject<RestoredSessionValidationStatus>('not-required');
    customer$ = new BehaviorSubject<Customer | null>(null);

    const sessionRestoreMock: Partial<jest.Mocked<FabuiSessionRestoreService>> = {
      restoreSessionToken: jest.fn().mockReturnValue(restoredToken),
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
      markRestoredSessionValidationValid: jest.fn(),
      markRestoredSessionValidationInvalid: jest.fn(),
      cancelPendingOrInvalidRestoreValidation: jest.fn(),
      restoredSessionValidationStatus$: sessionValidationStatus$.asObservable(),
    };

    const authFacadeMock: Partial<MepAuthenticateFacade> = {
      sessionToken$: sessionToken$.asObservable(),
    };

    const customerFacadeMock: Partial<CustomerFacade> = {
      customer$: customer$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: WebStorageIdentityService, useValue: new WebStorageIdentityService() },
        { provide: CustomerFacade, useValue: customerFacadeMock },
        { provide: Router, useValue: { url: '/' } },
      ],
    });

    effects = TestBed.inject(FabuiSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiSessionRestoreService) as jest.Mocked<FabuiSessionRestoreService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should cancel restore validation when a fresh token arrives while status is pending', (done) => {
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: freshToken } as SetToken);

    effects.resetValidationOnFreshLoginToken$.subscribe(() => {
      expect(sessionRestore.cancelPendingOrInvalidRestoreValidation).toHaveBeenCalled();
      expect((effects as any).restoredAccessToken).toBeNull();
      done();
    });
  });

  it('should cancel restore validation when a fresh token arrives while status is invalid', (done) => {
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionValidationStatus$.next('invalid');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: freshToken } as SetToken);

    effects.resetValidationOnFreshLoginToken$.subscribe(() => {
      expect(sessionRestore.cancelPendingOrInvalidRestoreValidation).toHaveBeenCalled();
      done();
    });
  });

  it('should not fire when restoredAccessToken is null (no prior restore)', (done) => {
    // restoredAccessToken is null by default — fresh login with no prior restore
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: freshToken } as SetToken);

    effects.resetValidationOnFreshLoginToken$.subscribe({
      next: () => {
        throw new Error('Expected no emission');
      },
      complete: () => {
        expect(sessionRestore.cancelPendingOrInvalidRestoreValidation).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('should not fire when the same token arrives (restore SetToken itself)', (done) => {
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionValidationStatus$.next('pending');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: restoredToken } as SetToken);

    effects.resetValidationOnFreshLoginToken$.subscribe({
      next: () => {
        throw new Error('Expected no emission for restore SetToken');
      },
      complete: () => {
        expect(sessionRestore.cancelPendingOrInvalidRestoreValidation).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('should not fire when status is not-required or valid', (done) => {
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionValidationStatus$.next('not-required');
    actions$ = of({ type: MepAuthenticateActionTypes.SetToken, payload: freshToken } as SetToken);

    effects.resetValidationOnFreshLoginToken$.subscribe({
      next: () => {
        throw new Error('Expected no emission when status is not-required');
      },
      complete: () => {
        expect(sessionRestore.cancelPendingOrInvalidRestoreValidation).not.toHaveBeenCalled();
        done();
      },
    });
  });
});

describe('clearInvalidRestoredSession$ (guarded)', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiSessionPersistenceEffects;
  let sessionRestore: jest.Mocked<FabuiSessionRestoreService>;
  let sessionToken$: BehaviorSubject<SessionToken | null>;
  let sessionValidationStatus$: BehaviorSubject<RestoredSessionValidationStatus>;

  const freshToken = {
    uuid: 'token-new',
    expires: '2099-01-01T00:00:00.000Z',
    accessToken: 'new-access-token',
    name: 'New User',
    ownerCode: 'owner',
    profileCode: 'profile',
    profileType: 'type',
  } as unknown as SessionToken;

  beforeEach(() => {
    sessionToken$ = new BehaviorSubject<SessionToken | null>(null);
    sessionValidationStatus$ = new BehaviorSubject<RestoredSessionValidationStatus>('not-required');

    const sessionRestoreMock: Partial<jest.Mocked<FabuiSessionRestoreService>> = {
      restoreSessionToken: jest.fn(),
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
      markRestoredSessionValidationValid: jest.fn(),
      markRestoredSessionValidationInvalid: jest.fn(),
      cancelPendingOrInvalidRestoreValidation: jest.fn(),
      restoredSessionValidationStatus$: sessionValidationStatus$.asObservable(),
    };

    const authFacadeMock: Partial<MepAuthenticateFacade> = {
      sessionToken$: sessionToken$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: WebStorageIdentityService, useValue: new WebStorageIdentityService() },
        { provide: CustomerFacade, useValue: { customer$: new BehaviorSubject(null).asObservable() } },
        { provide: Router, useValue: { url: '/' } },
      ],
    });

    effects = TestBed.inject(FabuiSessionPersistenceEffects);
    sessionRestore = TestBed.inject(FabuiSessionRestoreService) as jest.Mocked<FabuiSessionRestoreService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should NOT dispatch ClearToken when a fresh login token is in the store (restoredAccessToken is null)', (done) => {
    // Simulate: fresh login arrived → restoredAccessToken already reset to null
    (effects as any).restoredAccessToken = null;
    sessionToken$.next(freshToken);
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    effects.clearInvalidRestoredSession$.subscribe({
      next: () => {
        throw new Error('ClearToken should not be dispatched for a fresh login token');
      },
      complete: () => {
        expect(sessionRestore.markRestoredSessionValidationInvalid).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('should keep restoredAccessToken set after dispatching ClearToken so resetValidationOnFreshLoginToken$ can still fire', (done) => {
    // Error fires BEFORE the fresh login — restoredAccessToken must survive so the
    // subsequent fresh SetToken can be distinguished from the restore.
    const restoredToken = { ...freshToken, accessToken: 'old-access-token' } as unknown as SessionToken;
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next(restoredToken); // store still holds the restored token
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    effects.clearInvalidRestoredSession$.subscribe(() => {
      expect(sessionRestore.markRestoredSessionValidationInvalid).toHaveBeenCalled();
      // restoredAccessToken must NOT be null — the fresh-login SetToken hasn't arrived yet
      expect((effects as any).restoredAccessToken).toBe(restoredToken.accessToken);
      done();
    });
  });
});

describe('reloadOnSessionErrorWithCode$', () => {
  let actions$: Observable<unknown>;
  let effects: FabuiSessionPersistenceEffects;
  let sessionToken$: BehaviorSubject<SessionToken | null>;
  let mockRouter: { url: string };

  const restoredToken = {
    uuid: 'token-old',
    expires: '2099-01-01T00:00:00.000Z',
    accessToken: 'old-access-token',
    name: 'Old User',
    ownerCode: 'owner',
    profileCode: 'profile',
    profileType: 'type',
  } as unknown as SessionToken;

  beforeEach(() => {
    jest.resetAllMocks();
    sessionToken$ = new BehaviorSubject<SessionToken | null>(null);
    mockRouter = { url: '/' };

    const sessionRestoreMock: Partial<jest.Mocked<FabuiSessionRestoreService>> = {
      restoreSessionToken: jest.fn().mockReturnValue(restoredToken),
      saveSessionToken: jest.fn(),
      clearSessionToken: jest.fn(),
      markRestoredSessionValidationValid: jest.fn(),
      markRestoredSessionValidationInvalid: jest.fn(),
      cancelPendingOrInvalidRestoreValidation: jest.fn(),
      restoredSessionValidationStatus$: new BehaviorSubject<RestoredSessionValidationStatus>(
        'not-required'
      ).asObservable(),
    };

    const authFacadeMock: Partial<MepAuthenticateFacade> = {
      sessionToken$: sessionToken$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        FabuiSessionPersistenceEffects,
        provideMockActions(() => actions$),
        { provide: FabuiSessionRestoreService, useValue: sessionRestoreMock },
        { provide: MepAuthenticateFacade, useValue: authFacadeMock },
        { provide: WebStorageIdentityService, useValue: new WebStorageIdentityService() },
        { provide: CustomerFacade, useValue: { customer$: new BehaviorSubject(null).asObservable() } },
        { provide: Router, useValue: mockRouter },
      ],
    });

    effects = TestBed.inject(FabuiSessionPersistenceEffects);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('should reload when GetSessionError fires, token matches restored token, and URL is login callback', fakeAsync(() => {
    // Arrange
    const reloadSpy = jest.spyOn(effects, 'reloadPage').mockImplementation(() => {});
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next(restoredToken);
    mockRouter.url = '/login?code=tpaas-code-xyz';
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    // Act
    effects.reloadOnSessionErrorWithCode$.subscribe();
    tick(0);

    // Assert
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  }));

  it('should reload when token store is empty (already cleared) and URL is login callback', fakeAsync(() => {
    // Arrange — token is null (cleared by clearInvalidRestoredSession$ before this fires)
    const reloadSpy = jest.spyOn(effects, 'reloadPage').mockImplementation(() => {});
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next(null);
    mockRouter.url = '/login?code=tpaas-code-xyz';
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    // Act
    effects.reloadOnSessionErrorWithCode$.subscribe();
    tick(0);

    // Assert
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  }));

  it('should not reload when a fresh token is in the store', fakeAsync(() => {
    // Arrange — store already has a fresh token, so this is NOT the restored-session failure path
    const reloadSpy = jest.spyOn(effects, 'reloadPage').mockImplementation(() => {});
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next({ ...restoredToken, accessToken: 'fresh-access-token' } as unknown as SessionToken);
    mockRouter.url = '/login?code=tpaas-code-xyz';
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    // Act
    effects.reloadOnSessionErrorWithCode$.subscribe();
    tick(0);

    // Assert
    expect(reloadSpy).not.toHaveBeenCalled();
  }));

  it('should not reload when URL has no code query parameter', fakeAsync(() => {
    // Arrange
    const reloadSpy = jest.spyOn(effects, 'reloadPage').mockImplementation(() => {});
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next(restoredToken);
    mockRouter.url = '/login';
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    // Act
    effects.reloadOnSessionErrorWithCode$.subscribe();
    tick(0);

    // Assert
    expect(reloadSpy).not.toHaveBeenCalled();
  }));

  it('should not reload when URL is not the login route', fakeAsync(() => {
    // Arrange
    const reloadSpy = jest.spyOn(effects, 'reloadPage').mockImplementation(() => {});
    (effects as any).restoredAccessToken = restoredToken.accessToken;
    sessionToken$.next(restoredToken);
    mockRouter.url = '/home?code=some-code';
    actions$ = of({ type: MepAuthenticateActionTypes.GetSessionError });

    // Act
    effects.reloadOnSessionErrorWithCode$.subscribe();
    tick(0);

    // Assert
    expect(reloadSpy).not.toHaveBeenCalled();
  }));
});
