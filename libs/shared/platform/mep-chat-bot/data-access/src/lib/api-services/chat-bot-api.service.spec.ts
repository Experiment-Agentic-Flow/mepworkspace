import { TestBed } from '@angular/core/testing';
import { ChatBotApiService } from './chat-bot-api.service';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { EMPTY, of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CmsAuthService } from '../services/cms-auth.service';

describe('ChatBotApiService', () => {
  let service: ChatBotApiService;
  let mockCmsAuthService: Partial<CmsAuthService>;
  let mockChatBotFacade: Partial<MepChatBotFacade>;
  let mockAuthenticationFacade: Partial<MepAuthenticateFacade>;

  beforeEach(() => {
    mockCmsAuthService = {
      agentName: 'TestAgent',
    };

    mockChatBotFacade = {
      isChatBotOpen$: of(true),
      sessionResponse$: of(undefined),
      isSessionStarted$: EMPTY,
      isInitializeSessionFailure$: EMPTY,
      openChatBot: jest.fn(),
      closeChatBot: jest.fn(),
      initializeSession: jest.fn(),
      sessionStarted: jest.fn(),
    };

    mockAuthenticationFacade = {
      userName$: of('mockUser'),
      userEmail$: of('mockEmail'),
    };

    TestBed.configureTestingModule({
      providers: [
        ChatBotApiService,
        { provide: CmsAuthService, useValue: mockCmsAuthService },
        { provide: MepChatBotFacade, useValue: mockChatBotFacade },
        { provide: MepAuthenticateFacade, useValue: mockAuthenticationFacade },
      ],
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

    it('should expose userName$ from facade', () => {
      service.userName$.subscribe((value) => {
        expect(value).toBe('mockUser');
      });
    });

    it('should expose userEmail$ from facade', () => {
      service.userEmail$.subscribe((value) => {
        expect(value).toBe('mockEmail');
      });
    });

    it('should expose isChatBotOpen$ from store', () => {
      service.isChatBotOpen$.subscribe((value) => {
        expect(value).toBeTruthy();
      });
    });

    it('should expose sessionResponse$ from store', () => {
      service.sessionResponse$.subscribe((value) => {
        expect(value).toBe('mock session response');
      });
    });

    it('should expose isSessionStarted$ from store', () => {
      service.isSessionStarted$.subscribe((value) => {
        expect(value).toBe(EMPTY);
      });
    });

    it('should expose isInitializeSessionFailure$ from store', () => {
      service.isInitializeSessionFailure$.subscribe((value) => {
        expect(value).toBe(EMPTY);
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

  describe('sessionStarted', () => {
    it('should call sessionStarted on the facade', () => {
      service.sessionStarted();

      expect(mockChatBotFacade.sessionStarted).toHaveBeenCalledTimes(1);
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
