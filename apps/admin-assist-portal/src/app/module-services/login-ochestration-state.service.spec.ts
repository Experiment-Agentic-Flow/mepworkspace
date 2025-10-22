import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { UserProfile } from '../models/user-profile.model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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
      }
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

  it('should provide the isAuthenticated', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.isAuthenticated$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});