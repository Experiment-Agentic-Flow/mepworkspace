import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {


    const mepAuthenticateFacadeStub = {
      get isAuthenticated$() {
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
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    expect(subject).toBeTruthy();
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
  it('should provide the Agent Name', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.agentName.set('Test Agent');

    expect(subject.agentName()).toEqual('Test Agent');
  });
});