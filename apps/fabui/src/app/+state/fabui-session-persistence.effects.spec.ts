import { TestBed } from '@angular/core/testing';
import { ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { skip } from 'rxjs/operators';
import {
  ClearToken,
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FabuiSessionPersistenceEffects } from './fabui-session-persistence.effects';
import {
  FabuiSessionRestoreService,
  RestoredSessionValidationStatus,
} from '../module-services/fabui-session-restore.service';
import { WebStorageIdentityService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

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
