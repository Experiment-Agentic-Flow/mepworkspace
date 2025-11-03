import { TestBed } from '@angular/core/testing';
import { ChatBotApiService } from './chat-bot-api.service';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { Store } from '@ngrx/store';
import { mepChatBotQuery } from '../+state/mep-chat-bot.selectors';
import { of, ReplaySubject } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import * as MepChatBotActions from "../+state/mep-chat-bot.actions";
import { CmsAuthService } from '../services/cms-auth.service';

describe('ChatBotApiService', () => {
  let service: ChatBotApiService;
  let actions$: ReplaySubject<any>;
  let mockCmsAuthService: Partial<CmsAuthService>;
  let mockChatBotFacade: Partial<MepChatBotFacade>;
  let mockAuthenticationFacade: Partial<MepAuthenticateFacade>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    mockCmsAuthService = {
      agentName: 'TestAgent'
    };

    mockChatBotFacade = {
      sessionResponse$: of(undefined),
      openChatBot: jest.fn(),
      closeChatBot: jest.fn(),
      initializeSession: jest.fn()
    };

    mockAuthenticationFacade = {
      userName$: of('mockUser'),
      userEmail$: of('mockEmail')
    }

    const storeStub = {
      select: jest.fn().mockImplementation((selector: any) => {
        if (selector === mepChatBotQuery.getSessionResponse) {
          return of('mock session response');
        }

        if (selector === mepChatBotQuery.getIsChatBotOpen) {
          return of(true);
        }

        return of(null);
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        ChatBotApiService,
        provideMockActions(() => actions$),
        { provide: Store, useValue: storeStub },
        { provide: CmsAuthService, useValue: mockCmsAuthService },
        { provide: MepChatBotFacade, useValue: mockChatBotFacade },
        { provide: MepAuthenticateFacade, useValue: mockAuthenticationFacade }
      ]
    });

    service = TestBed.inject(ChatBotApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Observable properties', () => {
    it('should expose agentName from service', () => {
      expect(service.agentName).toBe('TestAgent');
    });

    it('should expose userName$ from facade', (done) => {
      service.userName$.subscribe((value) => {
        expect(value).toBe('mockUser');
        done();
      });
    });

    it('should expose userEmail$ from facade', (done) => {
      service.userEmail$.subscribe((value) => {
        expect(value).toBe('mockEmail');
        done();
      });
    });

    it('should expose isChatBotOpen$ from store', (done) => {
      service.isChatBotOpen$.subscribe((value) => {
        expect(value).toBeTruthy();
        done();
      });
    });

    it('should expose sessionResponse$ from store', (done) => {
      service.sessionResponse$.subscribe((value) => {
        expect(value).toBe('mock session response');
        done();
      });
    });

    it('should emit InitializeSessionFailure action', (done) => {
      const action = new MepChatBotActions.InitializeSessionFailure({ error: 'error' });
      actions$.next(action);

      service.isInitializeSessionFailure$.subscribe((value) => {
        expect(value).toEqual(action);
        done();
      });
    });
  });

  describe('openChatBot', () => {
    it('should call openChatBot on the facade', () => {
      service.openChatBot();

      expect(mockChatBotFacade.openChatBot).toHaveBeenCalledTimes(1);
    });
  });

  describe('closeChatBot', () => {
    it('should call closeChatBot on the facade', () => {
      service.closeChatBot();

      expect(mockChatBotFacade.closeChatBot).toHaveBeenCalledTimes(1);
    });
  });

  describe('initializeSession', () => {
    it('should call initializeSession on the facade with the provided agentName', () => {
      service.initializeSession('TestAgent');

      expect(mockChatBotFacade.initializeSession).toHaveBeenCalledTimes(1);
      expect(mockChatBotFacade.initializeSession).toHaveBeenCalledWith('TestAgent');
    });
  });
});