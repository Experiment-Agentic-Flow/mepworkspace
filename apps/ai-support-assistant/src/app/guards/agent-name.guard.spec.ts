import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {AgentNameGuard } from './agent-name.guard';
import { LoginOrchestrationStateService } from '../module-services/login-ochestration-state.service';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { signal } from '@angular/core';


describe('AgentNameGuard', () => {
  let guard: AgentNameGuard;
  beforeEach(() => {


    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        AgentNameGuard,
        {
          provide: LoginOrchestrationStateService,
          useFactory: () =>
            MockService(LoginOrchestrationStateService,  {
              isAuthenticated$: EMPTY,
              sessionToken$: EMPTY,
              agentName: signal('')
            }),
        },
      ],
    });
    guard = TestBed.inject(AgentNameGuard);
    guard.window = <any>{
      location: {
        _href: 'http://localhost/currentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate the route if the agent name is not null', () => {
      const agentname = 'test-agent-name';
     
      let result = guard.canActivate({ queryParams: { agentname } } as any);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });

   describe('canActivate', () => {
    it('should activate the route if the agent name is empty', () => {
      const agentname = '';
     
      let result = guard.canActivate({ queryParams: { agentname } } as any);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });

   describe('canActivate', () => {
    it('should activate the route if the agent name is null', () => {
     
      let result = guard.canActivate({ queryParams: { } } as any);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });
});
