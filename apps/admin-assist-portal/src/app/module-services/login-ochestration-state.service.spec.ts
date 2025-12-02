import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';
import { UserProfile } from '../models/responses/user-profile.model';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
    const loginOrchestrationFacadeStub = {
      get userProfile$() {
        return of(<UserProfile>{ userId: 1, emailAddress: 'test@example.com', firstName: 'Test', lastName: 'User', userRoleTypes: ['Admin'] });
      }
    };

    const mepAuthenticateFacadeStub = {
      get isAuthenticated$() {
        return of(true);
      },
      get validAuthentication$() {
        return of(true);
      },
      get sessionToken$() {
        return of({ token: 'abc123' });
      },
      logout: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: LoginOrchestrationFacade, useFactory: () => loginOrchestrationFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide the userProfile', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.userProfile$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ userId: 1, emailAddress: 'test@example.com', firstName: 'Test', lastName: 'User', userRoleTypes: ['Admin'] });
  });

  it('should provide the sessionToken', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ token: 'abc123' });
  });

  it('should provide the isAuthenticated', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.isAuthenticated$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should provide the validAuthentication', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.validAuthentication$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should call logout operation from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    jest.spyOn(mepAuthenticateFacade, 'logout');

    const subject = TestBed.inject(LoginOrchestrationStateService);
    subject.logout('fake-redirect-url');

    expect(mepAuthenticateFacade.logout).toHaveBeenCalledWith('fake-redirect-url');
  });

  it('should assign tradeServiceUrl from environment', () => {
    const service = TestBed.inject(LoginOrchestrationStateService);
    jest.mock('../../environments/environment', () => ({
      environment: {
        tradeServiceUrl: 'https://mock-trade-service.test'
      },
    }));

    expect(service.tradeServiceUrl).toBe(env.environment.tradeServiceUrl);
  });

  it('should assign myProfileUrl from environment', () => {
    const service = TestBed.inject(LoginOrchestrationStateService);
    jest.mock('../../environments/environment', () => ({
      environment: {
        myProfileUrl: 'https://mock-profile-service.test'
      },
    }));

    expect(service.myProfileUrl).toBe(env.environment.myProfileUrl);
  });
});