import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import * as MepChatBotActions from './mep-chat-bot.actions';
import { SessionResponse } from '../models/session-response.model';
import { MepChatBotEffects } from './mep-chat-bot.effects';
import { CmsAuthService } from '../services/cms-auth.service';

describe('MepChatBotEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;
  let mockSessionResponse = {
    conversationId: '12345',
    expiresIn: 3600,
    token: 'abcdefg',
  } as SessionResponse;

  const cmsAuthServiceStub = {
    initializeSession: jest.fn(),
    refreshSession: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MepChatBotEffects,
        { provide: CmsAuthService, useFactory: () => cmsAuthServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(MepChatBotEffects);
    expect(effects).toBeTruthy();
  });

  describe('initializeSession$', () => {
    it('should dispatch the InitializeSessionSuccess action when session initialization succeeds', () => {
      actions$ = of(new MepChatBotActions.InitializeSession('agent-name'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const initializeSessionSpy = jest
        .spyOn(cmsAuthService, 'initializeSession')
        .mockReturnValue(of(mockSessionResponse));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.initializeSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(initializeSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.InitializeSessionSuccess(mockSessionResponse));
    });

    it('should dispatch the InitializeSessionFailure action when session initialization succeeds but the response is invalid', () => {
      actions$ = of(new MepChatBotActions.InitializeSession('agent-name'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const initializeSessionSpy = jest.spyOn(cmsAuthService, 'initializeSession').mockReturnValue(of(undefined));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.initializeSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(initializeSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.InitializeSessionFailure('No session response received'));
    });

    it('should dispatch the InitializeSessionFailure action when session initialization fails', () => {
      actions$ = of(new MepChatBotActions.InitializeSession('agent-name'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const initializeSessionSpy = jest.spyOn(cmsAuthService, 'initializeSession').mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.initializeSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(initializeSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.InitializeSessionFailure('Error'));
    });
  });

  describe('refreshSession$', () => {
    it('should dispatch the RefreshSessionSuccess action when session refresh succeeds', () => {
      actions$ = of(new MepChatBotActions.RefreshSession('token'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const refreshSessionSpy = jest.spyOn(cmsAuthService, 'refreshSession').mockReturnValue(of(mockSessionResponse));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.refreshSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(refreshSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.RefreshSessionSuccess(mockSessionResponse));
    });

    it('should dispatch the RefreshSessionFailure action when session refresh succeeds but the response is invalid', () => {
      actions$ = of(new MepChatBotActions.RefreshSession('token'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const refreshSessionSpy = jest.spyOn(cmsAuthService, 'refreshSession').mockReturnValue(of(undefined));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.refreshSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(refreshSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.RefreshSessionFailure('Failed to refresh session'));
    });

    it('should dispatch the RefreshSessionFailure action when session refresh fails', () => {
      actions$ = of(new MepChatBotActions.RefreshSession('token'));

      const emits = [];
      const cmsAuthService = TestBed.inject(CmsAuthService);
      const refreshSessionSpy = jest.spyOn(cmsAuthService, 'refreshSession').mockReturnValue(throwError('Error'));

      const effect = TestBed.inject(MepChatBotEffects);
      effect.refreshSession$.subscribe((result) => {
        emits.push(result);
      });

      expect(refreshSessionSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new MepChatBotActions.RefreshSessionFailure('Error'));
    });
  });

  describe('refreshSessionTimer$', () => {
    it('should dispatch RefreshSession after the expiresIn timeout when action is InitializeSessionSuccess', fakeAsync(() => {
      const sessionResponse = {
        token: 'abc123',
        expiresIn: 35,
        conversationId: 'conv123',
      } as SessionResponse;

      const effect = TestBed.inject(MepChatBotEffects);
      const action = new MepChatBotActions.InitializeSessionSuccess(sessionResponse);
      actions$ = of(action);

      const emittedActions: any[] = [];
      effect.refreshSessionTimer$.subscribe((a) => emittedActions.push(a));

      tick(5000);

      expect(emittedActions.length).toBe(1);
      expect(emittedActions[0]).toEqual(new MepChatBotActions.RefreshSession('abc123'));
    }));

    it('should dispatch RefreshSession after the expiresIn timeout when action is RefreshSessionSuccess', fakeAsync(() => {
      const sessionResponse = {
        token: 'def456',
        expiresIn: 35,
        conversationId: 'conv456',
      } as SessionResponse;

      const effect = TestBed.inject(MepChatBotEffects);
      const action = new MepChatBotActions.RefreshSessionSuccess(sessionResponse);
      actions$ = of(action);

      const emittedActions: any[] = [];
      effect.refreshSessionTimer$.subscribe((a) => emittedActions.push(a));

      tick(5000);

      expect(emittedActions.length).toBe(1);
      expect(emittedActions[0]).toEqual(new MepChatBotActions.RefreshSession('def456'));
    }));
  });
});
