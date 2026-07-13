import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {AgentNameGuard } from './agent-name.guard';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { signal } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { AgentNameService } from '../module-services/agent-name.service';


describe('AgentNameGuard', () => {
  let guard: AgentNameGuard;
  let agentNameService: AgentNameService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [AgentNameGuard, AgentNameService],
    });

    guard = TestBed.inject(AgentNameGuard);
    agentNameService = TestBed.inject(AgentNameService);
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
      expect(agentNameService.agentName()).toEqual(agentname);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });

   describe('canActivate', () => {
    it('should activate the route if the agent name is empty', () => {
      const agentname = '';
     
      let result = guard.canActivate({ queryParams: { agentname } } as any);
      expect(agentNameService.agentName()).toEqual('');
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });

   describe('canActivate', () => {
    it('should activate the route if the agent name is null', () => {
     
      let result = guard.canActivate({ queryParams: { } } as any);
      expect(agentNameService.agentName()).toEqual('');
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

  });

  describe('canActivate', () => {
    it('should not set agent name when one already exists', () => {
      const route = {
        queryParams: { agentname: 'new-agent' },
      } as unknown as ActivatedRouteSnapshot;

      agentNameService.agentName.set('existing-agent');
      const setSpy = jest.spyOn(agentNameService.agentName, 'set');

      const result = guard.canActivate(route);

      expect(agentNameService.agentName()).toBe('existing-agent');
      expect(result).toBe(true);
      expect(setSpy).not.toHaveBeenCalled();
    });
  });

});
